"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  extractAiContent,
  createAiText,
} = require("../lib/aiCompletion");
const { buildDiagnosisPrompt, TOKEN_BUDGETS } = require("../lib/aiPrompts");

const silentLogger = { error() {} };

function mockGroq(responses) {
  const calls = [];
  return {
    calls,
    chat: {
      completions: {
        async create(params) {
          calls.push(params);
          const next = responses[calls.length - 1];
          if (!next) throw new Error("unexpected extra AI call");
          return next;
        },
      },
    },
  };
}

function completion(content, finishReason = "stop", reasoningTokens = 40) {
  return {
    choices: [
      {
        finish_reason: finishReason,
        message: { content, reasoning: "private trace, never shown" },
      },
    ],
    usage: {
      completion_tokens: 300,
      completion_tokens_details: { reasoning_tokens: reasoningTokens },
    },
  };
}

const baseArgs = {
  model: "openai/gpt-oss-120b",
  messages: [{ role: "user", content: "diagnose" }],
  maxCompletionTokens: TOKEN_BUDGETS.diagnosis,
  reasoningEffort: "low",
  label: "diagnosis",
  logger: silentLogger,
};

test("normal content returns in one attempt with safe params", async () => {
  const groq = mockGroq([completion("**Likely cause:** dust.")]);
  const { text, attempts } = await createAiText(groq, baseArgs);
  assert.equal(text, "**Likely cause:** dust.");
  assert.equal(attempts, 1);
  assert.equal(groq.calls[0].reasoning_effort, "low");
  assert.equal(groq.calls[0].include_reasoning, false);
  assert.ok(groq.calls[0].max_completion_tokens >= 1200);
  assert.equal(groq.calls[0].max_tokens, undefined);
});

test("reasoning-starved empty content retries at double budget (aiEmpty regression)", async () => {
  // Exactly the live failure: reasoning consumed the whole cap,
  // finish_reason=length, content empty.
  const groq = mockGroq([
    completion("", "length", 550),
    completion("**Likely cause:** blocked vents."),
  ]);
  const { text, attempts } = await createAiText(groq, baseArgs);
  assert.equal(text, "**Likely cause:** blocked vents.");
  assert.equal(attempts, 2);
  assert.equal(
    groq.calls[1].max_completion_tokens,
    Math.min(TOKEN_BUDGETS.diagnosis * 2, 2800)
  );
});

test("truncated non-empty content retries and prefers complete answer", async () => {
  const groq = mockGroq([
    completion("**Likely cause:** partial ans", "length"),
    completion("**Likely cause:** complete answer."),
  ]);
  const { text, attempts } = await createAiText(groq, baseArgs);
  assert.equal(text, "**Likely cause:** complete answer.");
  assert.equal(attempts, 2);
});

test("empty after retry returns empty text for localised error mapping", async () => {
  const groq = mockGroq([
    completion("", "length", 1400),
    completion(null, "length", 2800),
  ]);
  const { text, attempts, meta } = await createAiText(groq, baseArgs);
  assert.equal(text, "");
  assert.equal(attempts, 2);
  assert.equal(meta.finishReason, "length");
  assert.equal(meta.reasoningTokens, 2800);
});

test("content arrays are joined; reasoning is never used as answer", () => {
  assert.equal(
    extractAiContent({
      choices: [
        {
          message: {
            content: [{ type: "text", text: "Hello " }, { text: "world" }],
            reasoning: "secret",
          },
        },
      ],
    }),
    "Hello world"
  );
  assert.equal(
    extractAiContent({
      choices: [{ message: { content: "", reasoning: "secret" } }],
    }),
    ""
  );
  assert.equal(extractAiContent(null), "");
  assert.equal(extractAiContent({ choices: [] }), "");
});

test("his exact inputs build a valid prompt in en/hi/kn", () => {
  for (const language of ["en", "hi", "kn"]) {
    const prompt = buildDiagnosisPrompt({
      device: "Laptop - Apple MacBook Air",
      problem: "my laptop is over heating",
      language,
    });
    assert.match(prompt, /MacBook Air/);
    assert.match(prompt, /over heating/);
    assert.match(prompt, /120–150 words/);
  }
  assert.match(
    buildDiagnosisPrompt({
      device: "Laptop - Apple MacBook Air",
      problem: "my laptop is over heating",
      language: "hi",
    }),
    /Devanagari/
  );
  assert.match(
    buildDiagnosisPrompt({
      device: "Laptop - Apple MacBook Air",
      problem: "my laptop is over heating",
      language: "kn",
    }),
    /Kannada script/
  );
});
