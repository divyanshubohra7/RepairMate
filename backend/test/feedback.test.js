"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateFeedback,
  validateFeedbackStatus,
  parseFeedbackId,
  parseFeedbackQuery,
  parseAdminEmails,
  isAdminEmail,
  escapeLike,
} = require("../lib/feedback");
const { ERROR_CODES } = require("../lib/apiErrors");

test("valid feedback is normalised with contact defaulting on", () => {
  const { value, error } = validateFeedback({
    category: "AI_QUALITY",
    rating: "4",
    message: "  Diagnosis was helpful but too short.  ",
    language: "hi-IN",
    platform: "android",
    appVersion: "1.0",
  });
  assert.equal(error, undefined);
  assert.deepEqual(value, {
    category: "ai_quality",
    rating: 4,
    message: "Diagnosis was helpful but too short.",
    contactOk: true,
    language: "hi",
    platform: "android",
    appVersion: "1.0",
  });
});

test("feedback validation rejects bad category, rating, message and contact", () => {
  const base = { category: "bug", rating: 5, message: "It broke" };
  assert.equal(
    validateFeedback({ ...base, category: "spam" }).code,
    "FEEDBACK_INVALID_CATEGORY"
  );
  for (const rating of [0, 6, 3.5, "five", null]) {
    assert.equal(
      validateFeedback({ ...base, rating }).code,
      "FEEDBACK_INVALID_RATING"
    );
  }
  assert.equal(
    validateFeedback({ ...base, message: " x " }).code,
    "FEEDBACK_MESSAGE_REQUIRED"
  );
  assert.equal(
    validateFeedback({ ...base, message: "x".repeat(2001) }).code,
    "FEEDBACK_MESSAGE_TOO_LONG"
  );
  assert.equal(
    validateFeedback({ ...base, contactOk: "yes" }).code,
    "FEEDBACK_INVALID_CONTACT"
  );
  assert.equal(validateFeedback({ ...base, contactOk: false }).value.contactOk, false);
});

test("feedback language/platform fall back safely and version is capped", () => {
  const { value } = validateFeedback({
    category: "feature",
    rating: 5,
    message: "Add dark mode",
    language: "fr",
    platform: "smart-tv",
    appVersion: "x".repeat(100),
  });
  assert.equal(value.language, "en");
  assert.equal(value.platform, "web");
  assert.equal(value.appVersion.length, 32);
});

test("admin allowlist is case-insensitive and fails closed when unset", () => {
  assert.equal(isAdminEmail("Dev@Example.com", "dev@example.com, other@example.com"), true);
  assert.equal(isAdminEmail(" dev@example.com ", "DEV@example.com"), true);
  assert.equal(isAdminEmail("user@example.com", "dev@example.com"), false);
  assert.equal(isAdminEmail("dev@example.com", ""), false);
  assert.equal(isAdminEmail("dev@example.com", undefined), false);
  assert.equal(isAdminEmail("", "dev@example.com"), false);
  assert.deepEqual([...parseAdminEmails(" A@x.com,,b@x.com ")], ["a@x.com", "b@x.com"]);
});

test("feedback status transitions accept only known statuses", () => {
  for (const status of ["new", "reviewed", "resolved"]) {
    assert.deepEqual(validateFeedbackStatus({ status }).value, { status });
  }
  assert.deepEqual(validateFeedbackStatus({ status: " RESOLVED " }).value, {
    status: "resolved",
  });
  assert.equal(
    validateFeedbackStatus({ status: "archived" }).code,
    "FEEDBACK_INVALID_STATUS"
  );
  assert.equal(validateFeedbackStatus({}).code, "FEEDBACK_INVALID_STATUS");
});

test("admin query parsing clamps pagination and filters", () => {
  assert.deepEqual(
    parseFeedbackQuery({
      page: "3",
      limit: "500",
      status: "new",
      category: "bug",
      search: "  crash  ",
    }),
    { page: 3, limit: 50, offset: 100, status: "new", category: "bug", search: "crash" }
  );
  const fallback = parseFeedbackQuery({ page: "-2", status: "x", category: "y" });
  assert.equal(fallback.page, 1);
  assert.equal(fallback.status, null);
  assert.equal(fallback.category, null);
  assert.equal(parseFeedbackId("42"), 42);
  assert.equal(parseFeedbackId("0"), null);
  assert.equal(parseFeedbackId("1.5"), null);
  assert.equal(escapeLike("100%_\\"), "100\\%\\_\\\\");
});

test("feedback/admin error codes exist in the API contract", () => {
  for (const code of [
    "FEEDBACK_INVALID_CATEGORY",
    "FEEDBACK_INVALID_RATING",
    "FEEDBACK_MESSAGE_REQUIRED",
    "FEEDBACK_MESSAGE_TOO_LONG",
    "FEEDBACK_FAILED",
    "TOO_MANY_FEEDBACK",
    "ADMIN_ACCESS_DENIED",
    "FEEDBACK_NOT_FOUND",
    "FEEDBACK_LOAD_FAILED",
    "FEEDBACK_UPDATE_FAILED",
    "FEEDBACK_DELETE_FAILED",
  ]) {
    assert.ok(ERROR_CODES.includes(code), code);
  }
});
