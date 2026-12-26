const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const Groq = require("groq-sdk");
const mysql = require("mysql2/promise");
const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const ffmpegPath = require("ffmpeg-static");
const { execFile } = require("child_process");
const { promisify } = require("util");
const fs = require("fs");
const os = require("os");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const path = require("path");
const {
  buildAllowedOrigins,
  isOriginAllowed,
  normalizeCoordinates,
  validateAiReport,
  validateAccountDeletion,
} = require("./lib/playReadiness");
const {
  SYSTEM_PROMPT,
  TOKEN_BUDGETS,
  normaliseLanguage,
  buildDiagnosisPrompt,
  buildPartsPrompt,
  buildHealthPrompt,
  buildComparisonPrompt,
} = require("./lib/aiPrompts");
const { apiError } = require("./lib/apiErrors");
const { createAiText } = require("./lib/aiCompletion");
const {
  validateFeedback,
  validateFeedbackStatus,
  parseFeedbackId,
  parseFeedbackQuery,
  isAdminEmail,
  escapeLike,
} = require("./lib/feedback");
const HEALTH_UPLOAD_DIR = path.join(
  os.tmpdir(),
  "repairmate-health-uploads"
);

fs.mkdirSync(HEALTH_UPLOAD_DIR, { recursive: true });

const healthStorage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, HEALTH_UPLOAD_DIR);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `health-${Date.now()}-${require("crypto").randomUUID()}${extension}`;

    callback(null, uniqueName);
  },
});

const healthUpload = multer({
  storage: healthStorage,

  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      return callback(null, true);
    }

    callback(new Error("Unsupported image or video format."));
  },
});

dotenv.config();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self)"
  );
  if (process.env.NODE_ENV === "production") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }
  next();
});
const PORT = process.env.PORT || 5000;
const execFileAsync = promisify(execFile);

// Website + Capacitor app origins; extend via CORS_ORIGINS (comma list).
const allowedOrigins = buildAllowedOrigins(process.env.CORS_ORIGINS);

app.use(cors({
  origin: function (origin, callback) {
    if (isOriginAllowed(origin, allowedOrigins)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: "2mb" }));

// --------------------------------------------------
// AUTH CONFIGURATION
// --------------------------------------------------

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const JWT_SECRET = process.env.JWT_SECRET;

if (!GOOGLE_CLIENT_ID || !JWT_SECRET || JWT_SECRET.length < 32) {
  console.error(
    "ERROR: Set GOOGLE_CLIENT_ID and a JWT_SECRET of at least 32 characters in your .env file."
  );
  process.exit(1);
}

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// --------------------------------------------------
// GROQ AI CONFIGURATION
// --------------------------------------------------

if (!process.env.GROQ_API_KEY) {
  console.error("ERROR: GROQ_API_KEY is missing from your .env file.");
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const TEXT_MODEL = "openai/gpt-oss-120b";
const VISION_MODEL = "qwen/qwen3.8-27b";

// --------------------------------------------------
// MYSQL CONNECTION
// --------------------------------------------------

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 4000,

  ssl: {
    minVersion: "TLSv1.2",
    rejectUnauthorized: process.env.DB_SSL_INSECURE !== "true",
  },

  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
});

// --------------------------------------------------
// MEDIA UPLOAD CONFIGURATION
// --------------------------------------------------

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    if (allowedMimeTypes.has(file.mimetype)) {
      return callback(null, true);
    }

    callback(
      new Error(
        "Unsupported file type. Upload a JPG, PNG, WEBP, GIF, MP4, WEBM, or MOV file."
      )
    );
  },
});

// --------------------------------------------------
// AI PROMPTS
// System prompt, concise summary formats, word/token budgets and
// language handling live in lib/aiPrompts.js (unit-tested there).
// User-visible errors carry a stable `code` from lib/apiErrors.js
// alongside the English `error` string, for frontend localisation.
// --------------------------------------------------

// --------------------------------------------------
// HELPER: SAVE REPAIR TO MYSQL
// --------------------------------------------------

async function saveRepair(userId, device, problem, diagnosis) {
  const [result] = await db.execute(
    `INSERT INTO repair_history (user_id, device, problem, diagnosis)
     VALUES (?, ?, ?, ?)`,
    [userId, device, problem, diagnosis]
  );

  return result.insertId;
}

// --------------------------------------------------
// BASIC HEALTH CHECK
// --------------------------------------------------

app.get("/", (req, res) => {
  res.json({
    message: "RepairMate backend is running!",
    status: "OK",
  });
});

// --------------------------------------------------
// MYSQL HEALTH CHECK
// --------------------------------------------------

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      status: "OK",
      message: "RepairMate backend and MySQL are connected.",
    });
  } catch (error) {
    console.error("MySQL health check failed:", error.message);

    res.status(500).json({
      status: "ERROR",
      message: "Backend is running, but MySQL is unavailable.",
      code: "DATABASE_UNAVAILABLE",
    });
  }
});

// --------------------------------------------------
// AUTHENTICATION
// POST /api/auth/google  (public)
// Everything else under /api requires a valid session token.
// --------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function issueToken(userId) {
  return jwt.sign({ uid: userId }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "7d",
  });
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: apiError("TOO_MANY_ATTEMPTS"),
});

// Used so "unknown email" takes as long as "wrong password".
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

app.post("/api/auth/google", async (req, res) => {
  const { credential } = req.body || {};

  if (!credential || typeof credential !== "string") {
    return res.status(400).json(apiError("GOOGLE_CREDENTIAL_MISSING"));
  }

  let payload;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });

    payload = ticket.getPayload();
  } catch (error) {
    console.error("Google token verification failed:", error.message);

    return res.status(401).json(apiError("GOOGLE_SIGN_IN_FAILED"));
  }

  if (!payload?.sub || !payload.email || !payload.email_verified) {
    return res.status(401).json(apiError("GOOGLE_ACCOUNT_UNVERIFIED"));
  }

    try {
    const email = payload.email.toLowerCase();

    let [rows] = await db.execute(
      "SELECT id FROM users WHERE google_sub = ?",
      [payload.sub]
    );

    if (rows.length > 0) {
      // Returning Google user
      await db.execute(
        "UPDATE users SET name = ?, picture = ? WHERE id = ?",
        [payload.name || null, payload.picture || null, rows[0].id]
      );
    } else {
      [rows] = await db.execute(
        "SELECT id FROM users WHERE email = ?",
        [email]
      );

      if (rows.length > 0) {
        // Link to existing email account. Google verified this email,
        // so clear any password that was set without verification.
        await db.execute(
          `UPDATE users
           SET google_sub = ?, name = COALESCE(name, ?), picture = ?, password_hash = NULL
           WHERE id = ?`,
          [payload.sub, payload.name || null, payload.picture || null, rows[0].id]
        );
      } else {
        await db.execute(
          `INSERT INTO users (google_sub, email, name, picture)
           VALUES (?, ?, ?, ?)`,
          [payload.sub, email, payload.name || null, payload.picture || null]
        );
      }
    }

    const [userRows] = await db.execute(
      "SELECT id, email, name, picture FROM users WHERE google_sub = ?",
      [payload.sub]
    );

    const user = userRows[0];

    res.json({ token: issueToken(user.id), user });
  } catch (error) {
    console.error("Sign-in database error:", error.message);

    res.status(500).json(apiError("SIGN_IN_FAILED"));
  }
});

function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json(apiError("SIGN_IN_REQUIRED"));
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });

    req.userId = payload.uid;
    next();
  } catch (error) {
    return res.status(401).json(apiError("SESSION_EXPIRED"));
  }
}

app.post("/api/auth/register", authLimiter, async (req, res) => {
  const username = String(req.body?.username || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = req.body?.password;

  if (
    username.length < 3 ||
    username.length > 30 ||
    !/^[a-zA-Z0-9_]+$/.test(username)
  ) {
    return res.status(400).json(apiError("VALIDATION_USERNAME"));
  }

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json(apiError("VALIDATION_EMAIL"));
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  ) {
    return res.status(400).json(apiError("VALIDATION_PASSWORD"));
  }

  try {
    const [existing] = await db.execute(
      "SELECT id FROM users WHERE email = ? OR name = ?",
      [email, username]
    );

    if (existing.length > 0) {
      return res.status(409).json(apiError("EMAIL_OR_USERNAME_EXISTS"));
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      `INSERT INTO users (email, name, password_hash)
       VALUES (?, ?, ?)`,
      [email, username, passwordHash]
    );

    const user = {
      id: result.insertId,
      email,
      name: username,
      picture: null,
    };

    res.status(201).json({
      token: issueToken(user.id),
      user,
    });

  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json(apiError("EMAIL_OR_USERNAME_EXISTS"));
    }

    console.error("Register failed:", error.message);

    res.status(500).json(apiError("ACCOUNT_CREATE_FAILED"));
  }
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = req.body?.password;

  if (!email || typeof password !== "string" || !password) {
    return res.status(400).json(apiError("VALIDATION_EMAIL_PASSWORD_REQUIRED"));
  }

  try {
    const [rows] = await db.execute(
      "SELECT id, email, name, picture, password_hash FROM users WHERE email = ?",
      [email]
    );

    const found = rows[0];

    const passwordOk = await bcrypt.compare(
      password,
      found?.password_hash || DUMMY_HASH
    );

    if (!found || !found.password_hash || !passwordOk) {
      return res.status(401).json(apiError("INVALID_CREDENTIALS"));
    }

    const { password_hash, ...user } = found;

    res.json({ token: issueToken(user.id), user });
  } catch (error) {
    console.error("Login failed:", error.message);
    res.status(500).json(apiError("LOGIN_FAILED"));
  }
});

// Every route below this line is private.
app.use("/api", requireAuth);

// --------------------------------------------------
// AI CONTENT REPORTS + ACCOUNT DELETION (Play policy)
// --------------------------------------------------

const aiReportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: apiError("TOO_MANY_REPORTS"),
});

const accountDeletionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: apiError("TOO_MANY_ATTEMPTS"),
});

let aiReportsTableReady = null;
function ensureAiReportsTable() {
  if (!aiReportsTableReady) {
    aiReportsTableReady = db.execute(
      `CREATE TABLE IF NOT EXISTS ai_reports (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id BIGINT UNSIGNED NOT NULL,
        reason VARCHAR(32) NOT NULL,
        note VARCHAR(1000) NULL,
        context VARCHAR(120) NULL,
        output_excerpt TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_ai_reports_user (user_id),
        KEY idx_ai_reports_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
    ).catch((error) => {
      aiReportsTableReady = null;
      throw error;
    });
  }
  return aiReportsTableReady;
}

app.post("/api/ai-reports", aiReportLimiter, async (req, res) => {
  const { value, error, code } = validateAiReport(req.body || {});
  if (error) {
    return res.status(400).json({ error, code });
  }
  try {
    await ensureAiReportsTable();
    const [result] = await db.execute(
      `INSERT INTO ai_reports (user_id, reason, note, context, output_excerpt)
       VALUES (?, ?, ?, ?, ?)`,
      [req.userId, value.reason, value.note || null, value.context, value.outputExcerpt || null]
    );
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("AI report failed:", err.message);
    return res.status(500).json(apiError("AI_REPORT_FAILED"));
  }
});


// --------------------------------------------------
// IN-APP FEEDBACK + ADMIN INBOX
// Admin access is an ADMIN_EMAILS allowlist checked on the server
// against the authenticated account's email. Unset = nobody is an
// admin (fail closed); the frontend only hides/shows navigation.
// --------------------------------------------------

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: apiError("TOO_MANY_FEEDBACK"),
});

let feedbackTableReady = null;
function ensureFeedbackTable() {
  if (!feedbackTableReady) {
    feedbackTableReady = db.execute(
      `CREATE TABLE IF NOT EXISTS feedback (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id BIGINT UNSIGNED NOT NULL,
        category VARCHAR(32) NOT NULL,
        rating TINYINT UNSIGNED NOT NULL,
        message VARCHAR(2000) NOT NULL,
        contact_ok TINYINT(1) NOT NULL DEFAULT 1,
        language VARCHAR(8) NOT NULL DEFAULT 'en',
        platform VARCHAR(20) NOT NULL DEFAULT 'web',
        app_version VARCHAR(32) NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'new',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_feedback_user (user_id),
        KEY idx_feedback_status_created (status, created_at),
        KEY idx_feedback_category (category)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
    ).catch((error) => {
      feedbackTableReady = null;
      throw error;
    });
  }
  return feedbackTableReady;
}

app.post("/api/feedback", feedbackLimiter, async (req, res) => {
  const { value, error, code } = validateFeedback(req.body || {});
  if (error) {
    return res.status(400).json({ error, code });
  }
  try {
    await ensureFeedbackTable();
    const [result] = await db.execute(
      `INSERT INTO feedback
         (user_id, category, rating, message, contact_ok, language, platform, app_version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.userId,
        value.category,
        value.rating,
        value.message,
        value.contactOk ? 1 : 0,
        value.language,
        value.platform,
        value.appVersion,
      ]
    );
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    console.error("Feedback submit failed:", err.message);
    return res.status(500).json(apiError("FEEDBACK_FAILED"));
  }
});

async function currentUserIsAdmin(req) {
  const [rows] = await db.execute(
    "SELECT email FROM users WHERE id = ?",
    [req.userId]
  );
  return isAdminEmail(rows[0]?.email, process.env.ADMIN_EMAILS);
}

async function requireAdmin(req, res, next) {
  try {
    if (!(await currentUserIsAdmin(req))) {
      return res.status(403).json(apiError("ADMIN_ACCESS_DENIED"));
    }
    return next();
  } catch (err) {
    console.error("Admin check failed:", err.message);
    return res.status(500).json(apiError("ADMIN_CHECK_FAILED"));
  }
}

app.get("/api/admin/me", async (req, res) => {
  try {
    return res.json({ isAdmin: await currentUserIsAdmin(req) });
  } catch (err) {
    console.error("Admin check failed:", err.message);
    return res.status(500).json(apiError("ADMIN_CHECK_FAILED"));
  }
});

app.get("/api/admin/feedback", requireAdmin, async (req, res) => {
  const query = parseFeedbackQuery(req.query || {});
  const clauses = [];
  const params = [];
  if (query.status) {
    clauses.push("f.status = ?");
    params.push(query.status);
  }
  if (query.category) {
    clauses.push("f.category = ?");
    params.push(query.category);
  }
  if (query.search) {
    const like = `%${escapeLike(query.search)}%`;
    clauses.push(
      "(f.message LIKE ? ESCAPE '\\\\' OR u.name LIKE ? ESCAPE '\\\\' OR u.email LIKE ? ESCAPE '\\\\')"
    );
    params.push(like, like, like);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  try {
    await ensureFeedbackTable();
    const [[countRow]] = await db.execute(
      `SELECT COUNT(*) AS total
       FROM feedback f JOIN users u ON u.id = f.user_id ${where}`,
      params
    );
    const [rows] = await db.execute(
      `SELECT f.id, f.category, f.rating, f.message, f.contact_ok,
              f.language, f.platform, f.app_version, f.status,
              f.created_at, f.updated_at,
              u.name AS user_name, u.email AS user_email
       FROM feedback f
       JOIN users u ON u.id = f.user_id
       ${where}
       ORDER BY f.created_at DESC, f.id DESC
       LIMIT ? OFFSET ?`,
      [...params, query.limit, query.offset]
    );
    const total = Number(countRow?.total || 0);
    return res.json({
      feedback: rows.map((row) => ({
        ...row,
        contact_ok: Boolean(row.contact_ok),
      })),
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    });
  } catch (err) {
    console.error("Admin feedback load failed:", err.message);
    return res.status(500).json(apiError("FEEDBACK_LOAD_FAILED"));
  }
});

app.get("/api/admin/feedback/stats", requireAdmin, async (req, res) => {
  try {
    await ensureFeedbackTable();
    const [[totals]] = await db.execute(
      `SELECT COUNT(*) AS total,
              SUM(status = 'new') AS new_count,
              SUM(status = 'reviewed') AS reviewed_count,
              SUM(status = 'resolved') AS resolved_count,
              AVG(rating) AS average_rating
       FROM feedback`
    );
    const [byCategory] = await db.execute(
      `SELECT category, COUNT(*) AS count
       FROM feedback GROUP BY category`
    );
    return res.json({
      total: Number(totals?.total || 0),
      new: Number(totals?.new_count || 0),
      reviewed: Number(totals?.reviewed_count || 0),
      resolved: Number(totals?.resolved_count || 0),
      averageRating:
        totals?.average_rating == null
          ? null
          : Math.round(Number(totals.average_rating) * 10) / 10,
      byCategory: Object.fromEntries(
        byCategory.map((row) => [row.category, Number(row.count)])
      ),
    });
  } catch (err) {
    console.error("Admin feedback stats failed:", err.message);
    return res.status(500).json(apiError("FEEDBACK_LOAD_FAILED"));
  }
});

app.patch("/api/admin/feedback/:id", requireAdmin, async (req, res) => {
  const id = parseFeedbackId(req.params.id);
  if (!id) return res.status(404).json(apiError("FEEDBACK_NOT_FOUND"));
  const { value, error, code } = validateFeedbackStatus(req.body || {});
  if (error) return res.status(400).json({ error, code });
  try {
    await ensureFeedbackTable();
    const [result] = await db.execute(
      "UPDATE feedback SET status = ? WHERE id = ?",
      [value.status, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json(apiError("FEEDBACK_NOT_FOUND"));
    }
    return res.json({ success: true, id, status: value.status });
  } catch (err) {
    console.error("Admin feedback update failed:", err.message);
    return res.status(500).json(apiError("FEEDBACK_UPDATE_FAILED"));
  }
});

app.delete("/api/admin/feedback/:id", requireAdmin, async (req, res) => {
  const id = parseFeedbackId(req.params.id);
  if (!id) return res.status(404).json(apiError("FEEDBACK_NOT_FOUND"));
  try {
    await ensureFeedbackTable();
    const [result] = await db.execute("DELETE FROM feedback WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json(apiError("FEEDBACK_NOT_FOUND"));
    }
    return res.json({ success: true, id });
  } catch (err) {
    console.error("Admin feedback delete failed:", err.message);
    return res.status(500).json(apiError("FEEDBACK_DELETE_FAILED"));
  }
});

app.delete("/api/account", accountDeletionLimiter, async (req, res) => {
  let connection;
  try {
    const [users] = await db.execute(
      "SELECT id, password_hash FROM users WHERE id = ?",
      [req.userId]
    );
    if (users.length === 0) {
      return res.status(404).json(apiError("ACCOUNT_NOT_FOUND"));
    }
    const user = users[0];
    const { value, error, code } = validateAccountDeletion(
      req.body || {},
      Boolean(user.password_hash)
    );
    if (error) {
      return res.status(400).json({ error, code });
    }
    if (user.password_hash) {
      const passwordOk = await bcrypt.compare(value.password, user.password_hash);
      if (!passwordOk) {
        return res.status(401).json(apiError("INCORRECT_PASSWORD"));
      }
    }

    // Collect any legacy on-disk health media paths before deleting rows.
    const [mediaRows] = await db.execute(
      `SELECT hr.file_path
       FROM health_records hr
       JOIN devices d ON d.id = hr.device_id
       WHERE d.user_id = ? AND hr.file_path IS NOT NULL`,
      [req.userId]
    ).catch(() => [[]]);

    connection = await db.getConnection();
    await connection.beginTransaction();
    await connection.execute(
      `DELETE hr FROM health_records hr
       JOIN devices d ON d.id = hr.device_id
       WHERE d.user_id = ?`,
      [req.userId]
    );
    await connection.execute("DELETE FROM devices WHERE user_id = ?", [req.userId]);
    await connection.execute("DELETE FROM repair_history WHERE user_id = ?", [req.userId]);
    // ai_reports may not exist yet on older deployments.
    await ensureAiReportsTable().catch(() => {});
    await connection.execute("DELETE FROM ai_reports WHERE user_id = ?", [req.userId])
      .catch((err) => {
        if (err.code !== "ER_NO_SUCH_TABLE") throw err;
      });
    // Feedback may not exist yet on older deployments.
    await ensureFeedbackTable().catch(() => {});
    await connection.execute("DELETE FROM feedback WHERE user_id = ?", [req.userId])
      .catch((err) => {
        if (err.code !== "ER_NO_SUCH_TABLE") throw err;
      });
    const [result] = await connection.execute(
      "DELETE FROM users WHERE id = ?",
      [req.userId]
    );
    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json(apiError("ACCOUNT_NOT_FOUND"));
    }
    await connection.commit();

    const uploadRoot = path.resolve(HEALTH_UPLOAD_DIR);
    await Promise.all(
      mediaRows.map(async (row) => {
        if (!row.file_path) return;
        const storedPath = path.resolve(row.file_path);
        if (storedPath.startsWith(uploadRoot + path.sep)) {
          await fs.promises.unlink(storedPath).catch(() => {});
        }
      })
    );

    return res.json({ success: true, message: "Account deleted successfully." });
  } catch (err) {
    if (connection) await connection.rollback().catch(() => {});
    console.error("Account deletion failed:", err.message);
    return res.status(500).json(apiError("ACCOUNT_DELETE_FAILED"));
  } finally {
    if (connection) connection.release();
  }
});

// Health records belong to a device, so check the device's owner.
async function userOwnsDevice(userId, deviceId) {
  const [rows] = await db.execute(
    "SELECT id FROM devices WHERE id = ? AND user_id = ?",
    [deviceId, userId]
  );

  return rows.length > 0;
}

// --------------------------------------------------
// TEXT-BASED AI DIAGNOSIS
// POST /api/diagnose
// --------------------------------------------------

app.post("/api/diagnose", async (req, res) => {
  try {
    const device = String(req.body?.device || "").trim().slice(0, 300);
    const problem = String(req.body?.problem || "").trim();
    const language = normaliseLanguage(req.body?.language);

    if (!device || !problem || problem.length > 5000) {
      return res.status(400).json(apiError("VALIDATION_DIAGNOSIS_INPUT"));
    }

    const { text: diagnosis } = await createAiText(groq, {
      model: TEXT_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: buildDiagnosisPrompt({ device, problem, language }),
        },
      ],
      temperature: 0.3,
      maxCompletionTokens: TOKEN_BUDGETS.diagnosis,
      reasoningEffort: "low",
      label: "diagnosis",
    });

    if (!diagnosis) {
      return res.status(502).json(apiError("AI_DIAGNOSIS_EMPTY"));
    }

    let historyId = null;

    try {
      historyId = await saveRepair(req.userId, device, problem, diagnosis);
    } catch (dbError) {
      console.error("Could not save repair history:", dbError.message);
    }

    res.json({
      success: true,
      diagnosis,
      historyId,
      language,
    });
  } catch (error) {
    console.error("Text diagnosis failed:", error.message);

    res.status(500).json(apiError("AI_DIAGNOSIS_FAILED", {
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      }));
  }
});

// --------------------------------------------------
// HELPER: CONVERT IMAGE BUFFER TO DATA URL
// --------------------------------------------------

function imageBufferToDataUrl(buffer, mimetype) {
  return `data:${mimetype};base64,${buffer.toString("base64")}`;
}

// --------------------------------------------------
// HELPER: EXTRACT FRAMES FROM VIDEO
// NOTE: This extracts images only. It does not analyze audio.
// --------------------------------------------------

async function extractVideoFrames(videoBuffer) {
  if (!ffmpegPath) {
    throw new Error(
      "FFmpeg is unavailable. Check that ffmpeg-static is installed."
    );
  }

  const tempDirectory = await fs.promises.mkdtemp(
    path.join(os.tmpdir(), "repairmate-")
  );

  const videoPath = path.join(tempDirectory, "uploaded-video.mp4");
  const outputPattern = path.join(tempDirectory, "frame-%03d.jpg");

  try {
    await fs.promises.writeFile(videoPath, videoBuffer);

    // Extract up to three representative frames.
    await execFileAsync(
      ffmpegPath,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        videoPath,
        "-vf",
        "fps=1/3,scale=960:-2",
        "-frames:v",
        "3",
        "-q:v",
        "5",
        outputPattern,
      ],
      {
        timeout: 60000,
        maxBuffer: 5 * 1024 * 1024,
      }
    );

    const files = (await fs.promises.readdir(tempDirectory))
      .filter((name) => /^frame-\d+\.jpg$/.test(name))
      .sort();

    if (files.length === 0) {
      throw new Error(
        "No video frames could be extracted. Try another video."
      );
    }

    const frames = [];

    for (const file of files.slice(0, 3)) {
      const buffer = await fs.promises.readFile(
        path.join(tempDirectory, file)
      );

      frames.push({
        mimetype: "image/jpeg",
        buffer,
      });
    }

    return frames;
  } finally {
    await fs.promises.rm(tempDirectory, {
      recursive: true,
      force: true,
    });
  }
}

// --------------------------------------------------
// IMAGE / VIDEO AI ANALYSIS
// POST /api/diagnose-media
//
// FormData fields:
// media: image or video
// category: device category
// brand: device brand
// model: device model
// problem: description of the problem
// mode: diagnosis or parts
// language: en, hi, or kn (answer language; defaults to en)
// --------------------------------------------------

app.post(
  "/api/diagnose-media",
  upload.single("media"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json(apiError("UPLOAD_REQUIRED"));
      }

      const {
        category = "Unknown device",
        brand = "Unknown brand",
        model = "Unknown model",
        problem = "",
        mode = "diagnosis",
      } = req.body;
      const language = normaliseLanguage(req.body.language);
      const isParts = mode === "parts";

      const isVideo = req.file.mimetype.startsWith("video/");

      let images = [];

      if (isVideo) {
        images = await extractVideoFrames(req.file.buffer);
      } else {
        images = [
          {
            mimetype: req.file.mimetype,
            buffer: req.file.buffer,
          },
        ];
      }

      const imageContent = images.map((image) => ({
        type: "image_url",
        image_url: {
          url: imageBufferToDataUrl(image.buffer, image.mimetype),
        },
      }));

      const promptText = isParts
        ? buildPartsPrompt({
            category,
            brand,
            model,
            problem,
            language,
            mediaType: isVideo ? "video" : "image",
          })
        : buildDiagnosisPrompt({
            category,
            brand,
            model,
            problem,
            language,
            mediaType: isVideo ? "video" : "image",
          });

      const userContent = [
        { type: "text", text: promptText },
        ...imageContent,
      ];

      const { text: diagnosis } = await createAiText(groq, {
        model: VISION_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent },
        ],
        temperature: 0.2,
        maxCompletionTokens: isParts
          ? TOKEN_BUDGETS.parts
          : TOKEN_BUDGETS.diagnosis,
        reasoningEffort: "none",
        label: isParts ? "parts" : "media-diagnosis",
      });

      if (!diagnosis) {
        return res.status(502).json(apiError("AI_MEDIA_EMPTY"));
      }

      const deviceDescription = [category, brand, model]
        .filter(
          (value) =>
            value &&
            !["Unknown device", "Unknown brand", "Unknown model"].includes(
              value
            )
        )
        .join(" ");

      const historyDevice = deviceDescription || "Unknown device";

      const historyProblem = [
        isVideo ? "[Video uploaded]" : "[Image uploaded]",
        mode === "parts" ? "[Spare-parts identification]" : "[Diagnosis]",
        problem,
      ]
        .filter(Boolean)
        .join(" ");

      let historyId = null;

      try {
        historyId = await saveRepair(
          req.userId,
          historyDevice,
          historyProblem,
          diagnosis
        );
      } catch (dbError) {
        console.error("Could not save media repair history:", dbError.message);
      }

      res.json({
        success: true,
        diagnosis,
        historyId,
        mediaType: isVideo ? "video" : "image",
        mode,
        language,
        framesAnalyzed: images.length,
      });
    } catch (error) {
      console.error("Media analysis failed:", error.message);

      res.status(500).json(apiError("AI_MEDIA_FAILED", {
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      }));
    }
  }
);

// --------------------------------------------------
// GET ALL DEVICES
// GET /api/devices
// --------------------------------------------------

app.get("/api/devices", async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM devices WHERE user_id = ? ORDER BY id DESC",
      [req.userId]
    );

    res.json(rows);
  } catch (error) {
    console.error("Get devices failed:", error.message);

    res.status(500).json(apiError("DEVICES_FETCH_FAILED"));
  }
});

// --------------------------------------------------
// ADD A DEVICE
// POST /api/devices
// --------------------------------------------------

app.post("/api/devices", async (req, res) => {
  try {
    const { category, brand, model, nickname } = req.body;

    if (!category || !brand || !model) {
      return res.status(400).json(apiError("DEVICE_FIELDS_REQUIRED"));
    }

    const [result] = await db.execute(
      `INSERT INTO devices (user_id, category, brand, model, nickname)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.userId,
        category.trim(),
        brand.trim(),
        model.trim(),
        nickname?.trim() || null,
      ]
    );

    const [rows] = await db.execute(
      "SELECT * FROM devices WHERE id = ? AND user_id = ?",
      [result.insertId, req.userId]
    );

    return res.status(201).json({
      message: "Device registered successfully.",
      device: rows[0],
    });
  } catch (error) {
    console.error("Device registration error:", error);

    return res.status(500).json(apiError("DEVICE_CREATE_FAILED"));
  }
});

// --------------------------------------------------
// DELETE A DEVICE
// DELETE /api/devices/:id
// --------------------------------------------------

app.delete("/api/devices/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json(apiError("INVALID_DEVICE_ID"));
    }

    const [owned] = await db.execute(
      "SELECT id FROM devices WHERE id = ? AND user_id = ?",
      [id, req.userId]
    );
    if (owned.length === 0) {
      return res.status(404).json(apiError("DEVICE_NOT_FOUND"));
    }

    const [mediaRows] = await db.execute(
      "SELECT file_path FROM health_records WHERE device_id = ?",
      [id]
    ).catch(() => [[]]);

    // Remove health records before the device so no orphans remain.
    await db.execute("DELETE FROM health_records WHERE device_id = ?", [id]);
    await db.execute(
      "DELETE FROM devices WHERE id = ? AND user_id = ?",
      [id, req.userId]
    );

    const uploadRoot = path.resolve(HEALTH_UPLOAD_DIR);
    await Promise.all(
      mediaRows.map(async (row) => {
        if (!row.file_path) return;
        const storedPath = path.resolve(row.file_path);
        if (storedPath.startsWith(uploadRoot + path.sep)) {
          await fs.promises.unlink(storedPath).catch(() => {});
        }
      })
    );

    res.json({
      success: true,
      message: "Device deleted successfully.",
    });
  } catch (error) {
    console.error("Delete device failed:", error.message);

    res.status(500).json(apiError("DEVICE_DELETE_FAILED"));
  }
});

// --------------------------------------------------
// GET REPAIR HISTORY
// GET /api/history
// --------------------------------------------------

app.get("/api/history", async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, device, problem, diagnosis, status, created_at
       FROM repair_history
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
      [req.userId]
    );

    res.json(rows);
  } catch (error) {
    console.error("Get repair history failed:", error.message);

    res.status(500).json(apiError("HISTORY_FETCH_FAILED"));
  }
});

// --------------------------------------------------
// DELETE ONE REPAIR HISTORY RECORD
// DELETE /api/history/:id
//
// IMPORTANT: This route must appear only once.
// --------------------------------------------------

app.delete("/api/history/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json(apiError("INVALID_HISTORY_ID"));
    }

    const [result] = await db.execute(
      "DELETE FROM repair_history WHERE id = ? AND user_id = ?",
      [id, req.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json(apiError("HISTORY_NOT_FOUND"));
    }

    res.json({
      success: true,
      message: "Repair history deleted successfully.",
      id,
    });
  } catch (error) {
    console.error("Delete repair history failed:", error.message);

    res.status(500).json(apiError("HISTORY_DELETE_FAILED"));
  }
});

// --------------------------------------------------
// MACHINE HEALTH MONITORING
// --------------------------------------------------

// POST /api/health-records
// Upload media and analyze the device's visible condition.
//
// FormData:
// device_id: registered device ID
// checkpoint_day: 1, 7, 14, or 28
// problem: optional description
// language: en, hi, or kn (answer language; defaults to en)
// media: image or video

app.post(
  "/api/health-records",
  healthUpload.single("media"),
  async (req, res) => {
    let savedFilePath = null;

    try {
      if (!req.file) {
        return res.status(400).json(apiError("UPLOAD_REQUIRED"));
      }

      savedFilePath = req.file.path;

      const deviceId = Number(req.body.device_id);
      const checkpointDay = Number(req.body.checkpoint_day);
      const problem = String(req.body.problem || "").trim();
      const language = normaliseLanguage(req.body.language);

      if (!Number.isInteger(deviceId) || deviceId <= 0) {
        return res.status(400).json(apiError("INVALID_DEVICE_ID"));
      }

      if (![1, 7, 14, 28].includes(checkpointDay)) {
        return res.status(400).json(apiError("INVALID_CHECKPOINT_DAY"));
      }

      const [devices] = await db.execute(
        "SELECT * FROM devices WHERE id = ? AND user_id = ?",
        [deviceId, req.userId]
      );

      if (devices.length === 0) {
        return res.status(404).json(apiError("DEVICE_NOT_FOUND"));
      }

      const device = devices[0];
      const isVideo = req.file.mimetype.startsWith("video/");

      let images;

      if (isVideo) {
        const videoBuffer = await fs.promises.readFile(savedFilePath);
        images = await extractVideoFrames(videoBuffer);
      } else {
        images = [
          {
            mimetype: req.file.mimetype,
            buffer: await fs.promises.readFile(savedFilePath),
          },
        ];
      }

      const imageContent = images.map((image) => ({
        type: "image_url",
        image_url: {
          url: imageBufferToDataUrl(
            image.buffer,
            image.mimetype
          ),
        },
      }));

      const prompt = buildHealthPrompt({
        device,
        checkpointDay,
        problem,
        language,
      });

      const { text: observations } = await createAiText(groq, {
        model: VISION_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: [{ type: "text", text: prompt }, ...imageContent],
          },
        ],
        temperature: 0.2,
        maxCompletionTokens: TOKEN_BUDGETS.health,
        reasoningEffort: "none",
        label: "health",
      });

      if (!observations) {
        const emptyError = new Error("AI returned an empty health report.");
        emptyError.apiCode = "AI_HEALTH_EMPTY";
        emptyError.status = 502;
        throw emptyError;
      }

      const [result] = await db.execute(
        `INSERT INTO health_records
          (device_id, checkpoint_day, media_type, file_path, observations)
         VALUES (?, ?, ?, ?, ?)`,
        [
          deviceId,
          checkpointDay,
          isVideo ? "video" : "image",
          // Media is analysed transiently and deleted below; the
          // written observations are what we retain.
          "transient-not-retained",
          observations,
        ]
      );

      await fs.promises.unlink(savedFilePath).catch(() => {});
      savedFilePath = null;

      res.status(201).json({
        success: true,
        message: "Health record created successfully.",
        language,
        record: {
          id: result.insertId,
          device_id: deviceId,
          checkpoint_day: checkpointDay,
          media_type: isVideo ? "video" : "image",
          observations,
          created_at: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error("Create health record failed:", error.message);

      // Remove the uploaded file if processing failed.
      if (savedFilePath) {
        await fs.promises.unlink(savedFilePath).catch(() => {});
      }

      res
        .status(error.status || 500)
        .json(
          apiError(error.apiCode || "HEALTH_RECORD_CREATE_FAILED", {
            details:
              process.env.NODE_ENV === "development"
                ? error.message
                : undefined,
          })
        );
    }
  }
);

// GET /api/health-records/:deviceId
// Retrieve the health timeline for one device.

app.get("/api/health-records/:deviceId", async (req, res) => {
  try {
    const deviceId = Number(req.params.deviceId);

    if (!Number.isInteger(deviceId) || deviceId <= 0) {
      return res.status(400).json(apiError("INVALID_DEVICE_ID"));
    }

    if (!(await userOwnsDevice(req.userId, deviceId))) {
      return res.status(404).json(apiError("DEVICE_NOT_FOUND"));
    }

    const [rows] = await db.execute(
      `SELECT
          id,
          device_id,
          checkpoint_day,
          media_type,
          observations,
          created_at
       FROM health_records
       WHERE device_id = ?
       ORDER BY checkpoint_day ASC, created_at ASC, id ASC`,
      [deviceId]
    );

    res.json({
      success: true,
      records: rows,
    });
  } catch (error) {
    console.error("Get health timeline failed:", error.message);

    res.status(500).json(apiError("HEALTH_RECORDS_FETCH_FAILED"));
  }
});

// GET /api/health-records/:deviceId/compare?language=en|hi|kn
// Compare the latest observations from different checkpoints.

app.get(
  "/api/health-records/:deviceId/compare",
  async (req, res) => {
    try {
      const deviceId = Number(req.params.deviceId);

      if (!Number.isInteger(deviceId) || deviceId <= 0) {
        return res.status(400).json(apiError("INVALID_DEVICE_ID"));
      }

      if (!(await userOwnsDevice(req.userId, deviceId))) {
        return res.status(404).json(apiError("DEVICE_NOT_FOUND"));
      }

      const [records] = await db.execute(
        `SELECT
            id,
            device_id,
            checkpoint_day,
            media_type,
            observations,
            created_at
         FROM health_records
         WHERE device_id = ?
         ORDER BY checkpoint_day ASC, created_at DESC, id DESC`,
        [deviceId]
      );

      // Use the latest record for each checkpoint.
      const latestByDay = new Map();

      for (const record of records) {
        if (!latestByDay.has(record.checkpoint_day)) {
          latestByDay.set(record.checkpoint_day, record);
        }
      }

      const checkpoints = [...latestByDay.values()].sort(
        (a, b) => a.checkpoint_day - b.checkpoint_day
      );

      const language = normaliseLanguage(req.query.language);

      if (checkpoints.length < 2) {
        return res.json({
          success: true,
          message:
            "Upload records for at least two different checkpoints to compare observations.",
          code: "HEALTH_COMPARE_NEEDS_TWO_CHECKPOINTS",
          comparison: null,
          checkpoints,
          language,
        });
      }

      const comparisonPrompt = buildComparisonPrompt({
        checkpoints,
        language,
      });

      const { text: comparison } = await createAiText(groq, {
        model: TEXT_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: comparisonPrompt },
        ],
        temperature: 0.2,
        maxCompletionTokens: TOKEN_BUDGETS.comparison,
        reasoningEffort: "low",
        label: "comparison",
      });

      res.json({
        success: true,
        comparison:
          comparison || "The AI could not generate a comparison.",
        // Present only when the AI returned nothing, so the frontend
        // can show a localised message instead of the English fallback.
        ...(comparison ? {} : { code: "AI_COMPARISON_EMPTY" }),
        checkpoints,
        language,
      });
    } catch (error) {
      console.error("Compare health records failed:", error.message);

      res.status(500).json(apiError("HEALTH_COMPARE_FAILED", {
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      }));
    }
  }
);

// DELETE /api/health-records/:id
// Delete a health record and its locally stored media.

app.delete("/api/health-records/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json(apiError("INVALID_HEALTH_RECORD_ID"));
    }

    const [rows] = await db.execute(
      `SELECT hr.id, hr.file_path
       FROM health_records hr
       JOIN devices d ON d.id = hr.device_id
       WHERE hr.id = ? AND d.user_id = ?`,
      [id, req.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json(apiError("HEALTH_RECORD_NOT_FOUND"));
    }

    await db.execute(
      "DELETE FROM health_records WHERE id = ?",
      [id]
    );

    const storedPath = path.resolve(rows[0].file_path);
    const uploadRoot = path.resolve(HEALTH_UPLOAD_DIR);

    // Only delete files inside the dedicated health-uploads folder.
    if (storedPath.startsWith(uploadRoot + path.sep)) {
      await fs.promises.unlink(storedPath).catch((error) => {
        if (error.code !== "ENOENT") {
          console.error("Could not delete health media:", error.message);
        }
      });
    }

    res.json({
      success: true,
      message: "Health record deleted successfully.",
    });
  } catch (error) {
    console.error("Delete health record failed:", error.message);

    res.status(500).json(apiError("HEALTH_RECORD_DELETE_FAILED"));
  }
});

// --------------------------------------------------
// STORES NEAR ME
// --------------------------------------------------

async function handleStores(req, res, latValue, lngValue) {
  const coords = normalizeCoordinates(latValue, lngValue);
  if (!coords) {
    return res.status(400).json(apiError("VALIDATION_COORDINATES"));
  }
  try {
    const [rows] = await db.query(
      `SELECT id, name, address, phone, lat, lng,
          (6371 * ACOS(
            LEAST(1, COS(RADIANS(?)) * COS(RADIANS(lat)) * COS(RADIANS(lng) - RADIANS(?)) +
            SIN(RADIANS(?)) * SIN(RADIANS(lat)))
          )) AS distance_km
       FROM stores
       ORDER BY distance_km ASC
       LIMIT 20`,
      [coords.lat, coords.lng, coords.lat]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Stores error:", error.message);
    return res.status(500).json(apiError("STORES_FETCH_FAILED"));
  }
}

// Preferred: coordinates in the POST body (kept out of URLs/logs),
// already rounded by the client and rounded again here.
app.post("/api/stores", (req, res) =>
  handleStores(req, res, req.body?.lat, req.body?.lng)
);

// Backwards-compatible GET for older website builds.
app.get("/api/stores", (req, res) =>
  handleStores(req, res, req.query.lat, req.query.lng)
);

// --------------------------------------------------
// MULTER / GENERAL ERROR HANDLER
// --------------------------------------------------

app.use((error, req, res, next) => {
  console.error("Request error:", error.message);

  if (error.message === "Not allowed by CORS") {
    return res.status(403).json(apiError("ORIGIN_NOT_ALLOWED"));
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json(apiError("FILE_TOO_LARGE"));
    }

    return res.status(400).json(apiError("UPLOAD_FAILED"));
  }

  // Both upload fileFilters reject with an "Unsupported ..." message
  // (diagnose-media and health-records word it slightly differently).
  if (error.message && error.message.startsWith("Unsupported")) {
    return res.status(400).json(apiError("UNSUPPORTED_FILE_TYPE"));
  }

  res.status(500).json(apiError("SERVER_ERROR", {
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      }));
});

// --------------------------------------------------
// START SERVER
// --------------------------------------------------

module.exports = app;

async function startServer() {
  try {
    const connection = await db.getConnection();

    console.log("MySQL connected successfully!");

    connection.release();

    app.listen(PORT, () => {
      console.log(`RepairMate backend running at http://localhost:${PORT}`);
      console.log("Text diagnosis: POST /api/diagnose");
      console.log("Image/video analysis: POST /api/diagnose-media");
      console.log("Repair history: GET /api/history");
    });
  } catch (error) {
    console.error("MySQL connection failed:", error.message);
    console.error(
      "Check your MySQL service, database name, and backend .env settings."
    );

    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}
