"use strict";

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://repair-mate-six.vercel.app",
  // Capacitor app origins (Android https scheme, iOS capacitor scheme,
  // and the plain http variant some WebViews report).
  "https://localhost",
  "capacitor://localhost",
  "http://localhost",
];

function buildAllowedOrigins(envValue) {
  const extra = String(envValue || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return [...new Set([...DEFAULT_ALLOWED_ORIGINS, ...extra])];
}

function isOriginAllowed(origin, allowedOrigins) {
  // Non-browser clients (curl, health checks) send no Origin header.
  if (!origin) return true;
  return allowedOrigins.includes(String(origin).replace(/\/+$/, ""));
}

function roundCoordinate(value) {
  return Math.round(Number(value) * 100) / 100;
}

// Returns rounded { lat, lng } or null when input is not usable.
// Coordinates are deliberately coarsened to ~1 km precision: enough to
// sort nearby stores, not enough to pinpoint a user.
function normalizeCoordinates(latValue, lngValue) {
  const lat = Number(latValue);
  const lng = Number(lngValue);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat: roundCoordinate(lat), lng: roundCoordinate(lng) };
}

const AI_REPORT_REASONS = new Set(["unsafe", "wrong", "offensive", "other"]);

function validateAiReport(body = {}) {
  const reason = String(body.reason || "").trim().toLowerCase();
  if (!AI_REPORT_REASONS.has(reason)) {
    return { error: "Choose a valid report reason.", code: "AI_REPORT_INVALID_REASON" };
  }
  const note = String(body.note || "").trim();
  if (note.length > 1000) {
    return { error: "Report details must be 1000 characters or fewer.", code: "AI_REPORT_NOTE_TOO_LONG" };
  }
  const context = String(body.context || "ai-result").trim().slice(0, 120);
  const outputExcerpt = String(body.output_excerpt || "").slice(0, 2000);
  return { value: { reason, note, context, outputExcerpt } };
}

function validateAccountDeletion(body = {}, hasPassword) {
  if (String(body.confirm || "").trim().toUpperCase() !== "DELETE") {
    return { error: "Type DELETE to confirm account deletion.", code: "ACCOUNT_DELETE_CONFIRM_REQUIRED" };
  }
  if (hasPassword && (typeof body.password !== "string" || !body.password)) {
    return { error: "Enter your password to delete your account.", code: "ACCOUNT_DELETE_PASSWORD_REQUIRED" };
  }
  return { value: { password: body.password || "" } };
}

module.exports = {
  DEFAULT_ALLOWED_ORIGINS,
  buildAllowedOrigins,
  isOriginAllowed,
  normalizeCoordinates,
  roundCoordinate,
  validateAiReport,
  validateAccountDeletion,
  AI_REPORT_REASONS,
};
