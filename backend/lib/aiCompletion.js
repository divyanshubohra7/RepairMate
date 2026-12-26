"use strict";

// Shared Groq chat-completion handling for every AI endpoint.
//
// Why this exists: the text model (openai/gpt-oss-120b) is a reasoning
// model. Its reasoning tokens are drawn from the same completion budget
// as the visible answer, so a tight max_tokens cap can be spent entirely
// on reasoning and return finish_reason="length" with EMPTY content
// (the 2026-12-26 "aiEmpty" incident after caps were cut to 550/450).
// Defences, in order:
//   1. reasoning_effort "low" (text) / "none" (vision) so reasoning
//      stays small, and include_reasoning false so traces never leak.
//   2. Generous max_completion_tokens headroom (see TOKEN_BUDGETS);
//      the prompt word budget, not the token cap, controls length.
//   3. One automatic retry with double the budget when the answer is
//      empty or truncated (finish_reason="length").
//   4. Structured logging of finish_reason/usage on empty answers
//      (no user content) so the next incident is diagnosable.

function extractAiContent(completion) {
  const content = completion?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        typeof part === "string"
          ? part
          : typeof part?.text === "string"
            ? part.text
            : ""
      )
      .join("")
      .trim();
  }
  // Never fall back to message.reasoning: that is the model's private
  // trace, not an answer for the user.
  return "";
}

function completionMeta(completion) {
  const choice = completion?.choices?.[0] || {};
  const usage = completion?.usage || {};
  return {
    finishReason: choice.finish_reason || null,
    completionTokens: usage.completion_tokens ?? null,
    reasoningTokens:
      usage.completion_tokens_details?.reasoning_tokens ?? null,
  };
}

// groq: client with chat.completions.create
// Returns { text, completion, attempts, meta } — text may be "" only
// after the retry also came back empty; callers map that to their
// localised empty-result error.
async function createAiText(
  groq,
  {
    model,
    messages,
    temperature = 0.3,
    maxCompletionTokens,
    reasoningEffort,
    label = "ai",
    logger = console,
  } = {}
) {
  const baseParams = {
    model,
    messages,
    temperature,
    max_completion_tokens: maxCompletionTokens,
    include_reasoning: false,
    ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
  };

  let completion = await groq.chat.completions.create(baseParams);
  let text = extractAiContent(completion);
  let meta = completionMeta(completion);
  let attempts = 1;

  if (!text || meta.finishReason === "length") {
    logger.error(
      `AI ${label} ${text ? "truncated" : "empty"} on first attempt; retrying with larger budget`,
      { model, ...meta, maxCompletionTokens }
    );
    const retryCompletion = await groq.chat.completions.create({
      ...baseParams,
      max_completion_tokens: Math.min(maxCompletionTokens * 2, 2800),
    });
    attempts = 2;
    const retryText = extractAiContent(retryCompletion);
    const retryMeta = completionMeta(retryCompletion);
    if (retryText) {
      completion = retryCompletion;
      text = retryText;
      meta = retryMeta;
    } else {
      logger.error(`AI ${label} empty after retry`, {
        model,
        ...retryMeta,
        maxCompletionTokens: Math.min(maxCompletionTokens * 2, 2800),
      });
      meta = retryMeta;
    }
  }

  return { text, completion, attempts, meta };
}

module.exports = { extractAiContent, completionMeta, createAiText };
