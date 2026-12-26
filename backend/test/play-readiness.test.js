"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildAllowedOrigins,
  isOriginAllowed,
  normalizeCoordinates,
  validateAiReport,
  validateAccountDeletion,
} = require("../lib/playReadiness");

test("CORS allows website and Capacitor origins, rejects others", () => {
  const origins = buildAllowedOrigins("https://example.com/, https://repair-mate-six.vercel.app");
  assert.equal(isOriginAllowed("https://repair-mate-six.vercel.app", origins), true);
  assert.equal(isOriginAllowed("https://localhost", origins), true);
  assert.equal(isOriginAllowed("capacitor://localhost", origins), true);
  assert.equal(isOriginAllowed("http://localhost", origins), true);
  assert.equal(isOriginAllowed("https://example.com", origins), true);
  assert.equal(isOriginAllowed("https://evil.example", origins), false);
  assert.equal(isOriginAllowed(undefined, origins), true);
  assert.equal(origins.filter((o) => o === "https://repair-mate-six.vercel.app").length, 1);
});

test("coordinates are rounded to approximate precision and validated", () => {
  assert.deepEqual(normalizeCoordinates(12.9715987, 77.5945627), {
    lat: 12.97,
    lng: 77.59,
  });
  assert.equal(normalizeCoordinates("nope", 77.59), null);
  assert.equal(normalizeCoordinates(91, 77.59), null);
  assert.equal(normalizeCoordinates(12.97, 181), null);
  assert.equal(normalizeCoordinates(undefined, undefined), null);
});

test("AI report validation caps and whitelists fields", () => {
  const ok = validateAiReport({
    reason: "UNSAFE",
    note: "  dangerous step  ",
    context: "x".repeat(300),
    output_excerpt: "y".repeat(5000),
  });
  assert.equal(ok.value.reason, "unsafe");
  assert.equal(ok.value.note, "dangerous step");
  assert.equal(ok.value.context.length, 120);
  assert.equal(ok.value.outputExcerpt.length, 2000);
  assert.ok(validateAiReport({ reason: "spam" }).error);
  assert.ok(validateAiReport({ reason: "wrong", note: "z".repeat(1001) }).error);
});

test("account deletion requires typed confirmation and password when set", () => {
  assert.ok(validateAccountDeletion({}, true).error);
  assert.ok(validateAccountDeletion({ confirm: "DELETE" }, true).error);
  assert.equal(
    validateAccountDeletion({ confirm: "delete", password: "secret123" }, true).value.password,
    "secret123"
  );
  assert.ok(validateAccountDeletion({ confirm: "DELETE" }, false).value);
});
