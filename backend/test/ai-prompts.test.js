"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  SYSTEM_PROMPT,
  WORD_BUDGETS,
  TOKEN_BUDGETS,
  normaliseLanguage,
  languageInstruction,
  buildDiagnosisPrompt,
  buildPartsPrompt,
  buildHealthPrompt,
  buildComparisonPrompt,
} = require("../lib/aiPrompts");
const { ERROR_MESSAGES, ERROR_CODES, apiError } = require("../lib/apiErrors");
const {
  validateAiReport,
  validateAccountDeletion,
} = require("../lib/playReadiness");

function assertHeadingsInOrder(prompt, headings) {
  let lastIndex = -1;
  for (const heading of headings) {
    const index = prompt.indexOf(`**${heading}:**`);
    assert.ok(index > lastIndex, `heading "${heading}" missing or out of order`);
    lastIndex = index;
  }
}

test("normaliseLanguage accepts en/hi/kn variants and defaults to en", () => {
  assert.equal(normaliseLanguage("en"), "en");
  assert.equal(normaliseLanguage("en-US"), "en");
  assert.equal(normaliseLanguage("hi"), "hi");
  assert.equal(normaliseLanguage("hi-IN"), "hi");
  assert.equal(normaliseLanguage("Hindi"), "hi");
  assert.equal(normaliseLanguage("kn"), "kn");
  assert.equal(normaliseLanguage("kn_IN"), "kn");
  assert.equal(normaliseLanguage("Kannada"), "kn");
  assert.equal(normaliseLanguage(undefined), "en");
  assert.equal(normaliseLanguage(""), "en");
  assert.equal(normaliseLanguage("fr"), "en");
  assert.equal(normaliseLanguage(["hi", "en"]), "hi");
});

test("languageInstruction names the script and keeps technical terms/₹ as-is", () => {
  assert.match(languageInstruction("en"), /entirely in English/);
  assert.match(languageInstruction("hi"), /Hindi written in Devanagari script/);
  assert.match(languageInstruction("hi"), /including the headings/);
  assert.match(languageInstruction("kn"), /Kannada written in Kannada script/);
  assert.match(languageInstruction("kn"), /including the headings/);
  for (const lang of ["en", "hi", "kn"]) {
    assert.match(languageInstruction(lang), /₹ figures as-is/);
    assert.match(languageInstruction(lang), /technical part names/);
  }
});

test("word and token budgets are concise with Indic-script headroom", () => {
  assert.deepEqual(WORD_BUDGETS.diagnosis, { min: 230, max: 280 });
  assert.deepEqual(WORD_BUDGETS.parts, { min: 150, max: 180 });
  assert.deepEqual(WORD_BUDGETS.health, { min: 150, max: 180 });
  assert.deepEqual(WORD_BUDGETS.comparison, { min: 150, max: 180 });
  // Token caps are headroom, not length control: they must cover the
  // answer in Devanagari/Kannada PLUS reasoning tokens (gpt-oss-120b
  // reasoning draws from the same budget; 550/450 caps returned empty
  // content live on 2026-12-26). The word budgets above keep answers
  // short; createAiText retries once at double budget on empty/length.
  assert.equal(TOKEN_BUDGETS.diagnosis, 1400);
  assert.equal(TOKEN_BUDGETS.parts, 1100);
  assert.equal(TOKEN_BUDGETS.health, 1100);
  assert.equal(TOKEN_BUDGETS.comparison, 1200);
  for (const budget of Object.values(TOKEN_BUDGETS)) {
    assert.ok(budget >= 1000, "token budget too small for reasoning model");
  }
});

test("diagnosis prompt enforces the detailed 230-280 word format", () => {
  const prompt = buildDiagnosisPrompt({
    device: "Washing machine",
    problem: "It shakes and leaks.",
    language: "hi-IN",
  });
  assertHeadingsInOrder(prompt, [
    "Likely cause",
    "Severity & cost",
    "Difficulty & time",
    "Tools you may need",
    "Try this",
    "Safety",
    "Call a technician if",
  ]);
  assert.match(prompt, /HARD LIMIT: 230–280 words/);
  assert.match(prompt, /5-6 numbered safe steps/);
  assert.match(prompt, /Low, Medium, High, or Critical severity/);
  assert.match(prompt, /rough ₹ range/);
  assert.match(prompt, /No introduction, no closing summary/);
  assert.match(prompt, /Devanagari script/);
  assert.match(prompt, /Washing machine/);
  assert.match(prompt, /It shakes and leaks\./);
  // Old long-format sections must not creep back in.
  assert.doesNotMatch(prompt, /Estimated Repair Cost \(India\)/);
  assert.doesNotMatch(prompt, /Likely Causes/);
  assert.doesNotMatch(prompt, /Safe Troubleshooting Steps/);
});

test("diagnosis prompt puts safety first in emergencies and notes media limits", () => {
  const prompt = buildDiagnosisPrompt({
    category: "Phone",
    brand: "Acme",
    model: "X1",
    problem: "Battery is swollen",
    language: "kn",
    mediaType: "video",
  });
  assert.match(prompt, /put the \*\*Safety\*\* line first/);
  assert.match(prompt, /swollen\/damaged battery/);
  assert.match(prompt, /do not claim to have heard or analysed its audio/);
  assert.match(prompt, /Kannada script/);
});

test("parts prompt enforces the 150-180 word part format", () => {
  const prompt = buildPartsPrompt({
    category: "Fridge",
    brand: "Acme",
    model: "F2",
    problem: "What is this black cylinder?",
    language: "en",
    mediaType: "image",
  });
  assertHeadingsInOrder(prompt, [
    "Likely part",
    "Purpose",
    "To confirm compatibility",
    "Compatibility checklist",
    "Rough cost",
    "Safety",
  ]);
  assert.match(prompt, /HARD LIMIT: 150–180 words/);
  assert.match(prompt, /Never invent an exact part number/);
  assert.match(prompt, /rough ₹ range/);
});

test("health prompt enforces the 150-180 word observation format", () => {
  const prompt = buildHealthPrompt({
    device: { category: "AC", brand: "Acme", model: "A3" },
    checkpointDay: 7,
    problem: "Dust on the filter",
    language: "hi",
  });
  assertHeadingsInOrder(prompt, [
    "Visible condition",
    "Concerns",
    "Do now",
    "What to watch next",
    "Next checkpoint",
    "Limitation",
  ]);
  assert.match(prompt, /HARD LIMIT: 150–180 words/);
  assert.match(prompt, /at most 4 short numbered safe actions/);
  assert.match(prompt, /Checkpoint: Day 7/);
  assert.match(prompt, /Do not invent previous observations/);
});

test("comparison prompt enforces the 150-180 word comparison format", () => {
  const prompt = buildComparisonPrompt({
    checkpoints: [
      { checkpoint_day: 1, observations: "Filter clean." },
      { checkpoint_day: 28, observations: "Filter dusty, slight rattle noted." },
    ],
    language: "kn",
  });
  assertHeadingsInOrder(prompt, [
    "Changes",
    "Concerns",
    "Stable / unknown",
    "What to watch next",
    "Next steps",
  ]);
  assert.match(prompt, /HARD LIMIT: 150–180 words/);
  assert.match(prompt, /at most 4 short numbered safe steps/);
  assert.match(prompt, /DAY 1:\nFilter clean\./);
  assert.match(prompt, /DAY 28:/);
  assert.match(prompt, /comparing written AI observations, not the original images/);
});

test("system prompt keeps Play safety guardrails without the old long format", () => {
  for (const phrase of [
    "exposed wiring, capacitors, refrigerants",
    "gas leaks, burning smells, smoke, sparks, or electrical shocks",
    "Never invent exact part numbers, prices, or model compatibility",
    "weapons, bypassing safety systems, defeating locks/alarms",
    "swollen/damaged lithium batteries",
    "Never ask the user to share passwords, OTPs, payment details",
    "put the safety line first",
    "hard word budget",
    "no extra sections",
  ]) {
    assert.ok(SYSTEM_PROMPT.includes(phrase), `missing guardrail: ${phrase}`);
  }
  assert.doesNotMatch(SYSTEM_PROMPT, /Estimated Repair Cost \(India\) section/);
  assert.doesNotMatch(SYSTEM_PROMPT, /Include these sections in a normal diagnosis/);
  assert.doesNotMatch(SYSTEM_PROMPT, /separate estimated ranges/);
});

test("apiError returns the English error plus a stable code, additively", () => {
  assert.deepEqual(apiError("INVALID_CREDENTIALS"), {
    error:
      "Incorrect email or password. If you signed up with Google, use Continue with Google.",
    code: "INVALID_CREDENTIALS",
  });
  const withDetails = apiError("AI_DIAGNOSIS_FAILED", { details: "boom" });
  assert.equal(withDetails.code, "AI_DIAGNOSIS_FAILED");
  assert.equal(withDetails.details, "boom");
  // Extra fields can never override error/code; unknown codes degrade safely.
  assert.equal(apiError("AI_DIAGNOSIS_FAILED", { code: "X" }).code, "AI_DIAGNOSIS_FAILED");
  assert.deepEqual(apiError("NO_SUCH_CODE"), {
    error: ERROR_MESSAGES.SERVER_ERROR,
    code: "SERVER_ERROR",
  });
  for (const code of ERROR_CODES) {
    assert.match(code, /^[A-Z][A-Z0-9_]+$/);
    assert.ok(ERROR_MESSAGES[code].length > 0, `empty message for ${code}`);
  }
});

test("every error code used in server.js exists in the code table", () => {
  const serverSource = fs.readFileSync(
    path.join(__dirname, "..", "server.js"),
    "utf8"
  );
  const used = new Set();
  for (const match of serverSource.matchAll(/apiError\("([A-Z0-9_]+)"/g)) {
    used.add(match[1]);
  }
  for (const match of serverSource.matchAll(/code: "([A-Z0-9_]+)"/g)) {
    used.add(match[1]);
  }
  for (const match of serverSource.matchAll(/apiCode = "([A-Z0-9_]+)"/g)) {
    used.add(match[1]);
  }
  assert.ok(used.size >= 40, `expected many coded errors, found ${used.size}`);
  for (const code of used) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code),
      `server.js uses unknown error code ${code}`
    );
  }
  // No user-visible error response may bypass the code table.
  assert.doesNotMatch(serverSource, /\{\s*error: "/);
  assert.doesNotMatch(serverSource, /error: error\.message/);
});

test("play-readiness validators return codes the frontend can localise", () => {
  assert.equal(validateAiReport({ reason: "spam" }).code, "AI_REPORT_INVALID_REASON");
  assert.equal(
    validateAiReport({ reason: "wrong", note: "z".repeat(1001) }).code,
    "AI_REPORT_NOTE_TOO_LONG"
  );
  assert.equal(
    validateAccountDeletion({}, true).code,
    "ACCOUNT_DELETE_CONFIRM_REQUIRED"
  );
  assert.equal(
    validateAccountDeletion({ confirm: "DELETE" }, true).code,
    "ACCOUNT_DELETE_PASSWORD_REQUIRED"
  );
  for (const { code } of [
    validateAiReport({ reason: "spam" }),
    validateAccountDeletion({}, true),
  ]) {
    assert.ok(Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code));
  }
});
