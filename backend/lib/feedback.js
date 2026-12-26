"use strict";

// Pure validation / authorisation helpers for in-app feedback and the
// admin feedback inbox. Kept dependency-free so the rules are unit
// tested without a database.

const FEEDBACK_CATEGORIES = Object.freeze([
  "bug",
  "feature",
  "ai_quality",
  "other",
]);
const FEEDBACK_STATUSES = Object.freeze(["new", "reviewed", "resolved"]);
const FEEDBACK_PLATFORMS = Object.freeze(["web", "android", "ios", "other"]);
const FEEDBACK_LANGUAGES = Object.freeze(["en", "hi", "kn"]);
const MAX_FEEDBACK_MESSAGE = 2000;
const MIN_FEEDBACK_MESSAGE = 3;

function cleanString(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function normaliseFeedbackLanguage(value) {
  const text = cleanString(value, 20).toLowerCase();
  if (text.startsWith("hi")) return "hi";
  if (text.startsWith("kn")) return "kn";
  return "en";
}

function validateFeedback(body = {}) {
  const category = cleanString(body.category, 32).toLowerCase();
  if (!FEEDBACK_CATEGORIES.includes(category)) {
    return {
      error: "Choose a valid feedback category.",
      code: "FEEDBACK_INVALID_CATEGORY",
    };
  }

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return {
      error: "Choose a rating from 1 to 5 stars.",
      code: "FEEDBACK_INVALID_RATING",
    };
  }

  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
  if (rawMessage.length < MIN_FEEDBACK_MESSAGE) {
    return {
      error: "Please write a little more feedback.",
      code: "FEEDBACK_MESSAGE_REQUIRED",
    };
  }
  if (rawMessage.length > MAX_FEEDBACK_MESSAGE) {
    return {
      error: `Feedback must be ${MAX_FEEDBACK_MESSAGE} characters or fewer.`,
      code: "FEEDBACK_MESSAGE_TOO_LONG",
    };
  }

  if (
    body.contactOk !== undefined &&
    typeof body.contactOk !== "boolean"
  ) {
    return {
      error: "Contact preference must be true or false.",
      code: "FEEDBACK_INVALID_CONTACT",
    };
  }

  const platform = cleanString(body.platform, 20).toLowerCase();
  return {
    value: {
      category,
      rating,
      message: rawMessage,
      // Default on: feedback is tied to the signed-in account anyway,
      // and the form explains developers may reply by email. The user
      // can switch it off before sending.
      contactOk: body.contactOk === undefined ? true : body.contactOk,
      language: normaliseFeedbackLanguage(body.language),
      platform: FEEDBACK_PLATFORMS.includes(platform) ? platform : "web",
      appVersion: cleanString(body.appVersion, 32) || null,
    },
  };
}

function validateFeedbackStatus(body = {}) {
  const status = cleanString(body.status, 20).toLowerCase();
  if (!FEEDBACK_STATUSES.includes(status)) {
    return {
      error: "Choose a valid feedback status.",
      code: "FEEDBACK_INVALID_STATUS",
    };
  }
  return { value: { status } };
}

function parseFeedbackId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseFeedbackQuery(query = {}) {
  const page = Math.max(1, Math.min(10000, Number(query.page) || 1));
  const limit = Math.max(1, Math.min(50, Number(query.limit) || 20));
  const status = cleanString(query.status, 20).toLowerCase();
  const category = cleanString(query.category, 32).toLowerCase();
  return {
    page: Math.floor(page),
    limit: Math.floor(limit),
    offset: (Math.floor(page) - 1) * Math.floor(limit),
    status: FEEDBACK_STATUSES.includes(status) ? status : null,
    category: FEEDBACK_CATEGORIES.includes(category) ? category : null,
    search: cleanString(query.search, 100),
  };
}

// ADMIN_EMAILS is a comma-separated allowlist set in the backend
// environment. Empty/unset means nobody is an admin (fail closed).
function parseAdminEmails(value) {
  return new Set(
    String(value || "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

function isAdminEmail(email, adminEmailsValue) {
  const normalised = cleanString(email, 320).toLowerCase();
  if (!normalised) return false;
  return parseAdminEmails(adminEmailsValue).has(normalised);
}

function escapeLike(value) {
  return String(value).replace(/[\\%_]/g, (char) => `\\${char}`);
}

module.exports = {
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  FEEDBACK_PLATFORMS,
  FEEDBACK_LANGUAGES,
  MAX_FEEDBACK_MESSAGE,
  MIN_FEEDBACK_MESSAGE,
  validateFeedback,
  validateFeedbackStatus,
  parseFeedbackId,
  parseFeedbackQuery,
  parseAdminEmails,
  isAdminEmail,
  escapeLike,
};
