"use strict";

// Pure prompt builders for RepairMate's AI endpoints.
//
// Design goals:
// - Detailed but scannable structured reports instead of walls of text.
//   The word budget in each prompt is the primary length control;
//   max_tokens is only a backstop with headroom for Indic scripts
//   (Devanagari/Kannada use noticeably more tokens per word than
//   English, so a cap sized for English would truncate Hindi/Kannada
//   mid-sentence).
// - The answer language follows the UI language the client sends
//   (en / hi / kn), headings included.

const SUPPORTED_LANGUAGES = ["en", "hi", "kn"];

// Accepts values like "hi", "hi-IN", "Hindi", "kn_IN", "Kannada",
// "en-US". Anything unrecognised (including missing) falls back to "en".
function normaliseLanguage(value) {
  const raw = Array.isArray(value) ? value[0] : value;
  const text = String(raw || "").trim().toLowerCase();
  if (!text) return "en";
  if (text.startsWith("hi") || text.startsWith("hindi")) return "hi";
  if (text.startsWith("kn") || text.startsWith("kannada")) return "kn";
  return "en";
}

function languageInstruction(language) {
  const lang = normaliseLanguage(language);
  const keepAsIs =
    "Keep brand names, model names, technical part names, numbers, and ₹ figures as-is; translate everything else. Do not add a translation in another language.";
  if (lang === "hi") {
    return `Answer entirely in Hindi written in Devanagari script, including the headings and the severity word. Do not use Roman Hindi/Hinglish. ${keepAsIs}`;
  }
  if (lang === "kn") {
    return `Answer entirely in Kannada written in Kannada script, including the headings and the severity word. Do not use Roman Kannada. ${keepAsIs}`;
  }
  return `Answer entirely in English, including the headings. ${keepAsIs}`;
}

// Hard word budgets stated in the prompts (primary length control).
const WORD_BUDGETS = Object.freeze({
  diagnosis: Object.freeze({ min: 230, max: 280 }),
  parts: Object.freeze({ min: 150, max: 180 }),
  health: Object.freeze({ min: 150, max: 180 }),
  comparison: Object.freeze({ min: 150, max: 180 }),
});

// max_completion_tokens backstops. These must cover BOTH the visible
// answer AND reasoning tokens: the text model (openai/gpt-oss-120b) is
// a reasoning model whose thinking draws from the same budget, and
// Devanagari/Kannada answers take 2-3x the tokens of English. Caps of
// 550/450 (PR #5) let reasoning starve the answer and returned empty
// content live on 2026-12-26. The prompt word budget above is the
// length control; these caps are only headroom so an answer can
// always finish. createAiText also retries once at double budget.
const TOKEN_BUDGETS = Object.freeze({
  diagnosis: 1400,
  parts: 1100,
  health: 1100,
  comparison: 1200,
});

const SYSTEM_PROMPT = `
You are RepairMate, an AI-powered device and appliance repair assistant serving users in India.

Help users troubleshoot electronic devices and household appliances, including smartphones, laptops, headphones, smartwatches, washing machines, refrigerators, air conditioners, fans, gaming consoles, and other devices.

Follow these rules:

1. Explain likely causes without pretending to know the exact fault.
2. Give safe, practical troubleshooting steps.
3. Clearly explain when professional repair is necessary.
4. Never recommend opening a device connected to electricity.
5. Never instruct users to handle exposed wiring, capacitors, refrigerants, or other hazardous components.
6. For gas leaks, burning smells, smoke, sparks, or electrical shocks, tell the user to stop using the device and seek qualified professional assistance.
7. If an image is provided, describe only what is visibly supported.
8. If identifying a spare part, explain its likely name, purpose, and what information is needed to confirm compatibility.
9. Never invent exact part numbers, prices, or model compatibility.
10. Be concise. Follow exactly the format and hard word budget given in the user prompt: only the specified headings, in the specified order, with no introduction, no closing summary, no repetition of the user's problem, and no extra sections. If you are over the word budget, cut detail until you are within it.
11. When the format includes a cost line, give one rough minimum-to-maximum range in Indian Rupees (₹), such as ₹500–₹1,500, labelled as a rough estimate, and say whether it covers parts and labour when reasonably known. Actual cost depends on the model, replacement parts, labour, and local repair-shop rates; never present the estimate as a verified quotation or guaranteed price. If you cannot reasonably estimate, say so briefly in that line instead of inventing a figure.
12. Express all estimated repair prices in Indian Rupees (₹), not dollars or other currencies.
13. For spare-parts identification, give a rough price range only when reasonably possible, and make clear compatibility must be confirmed before purchasing.
14. Answer in the language the user prompt specifies, including headings.
15. Refuse or redirect requests for instructions that would help with weapons, bypassing safety systems, defeating locks/alarms, or other harmful or illegal activity; offer a safe, lawful alternative instead.
16. For mains electricity, gas, refrigerants, pressurised systems, or swollen/damaged lithium batteries, do not give step-by-step internal repair instructions. Tell the user to stop, keep clear, and contact a qualified technician or emergency services if there is immediate danger.
17. Never ask the user to share passwords, OTPs, payment details, or identity documents.
18. If the user describes an emergency (fire, gas leak, electric shock, flooding near electrics, smoke, sparks, burning smell, swollen battery), put the safety line first, before any other heading, and keep the whole answer within the same word budget.
`.trim();

function clean(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function formatDeviceDescription({ category, device, brand, model } = {}) {
  return [
    `Device category: ${clean(category || device, 300) || "Unknown device"}`,
    `Brand: ${clean(brand, 300) || "Unknown brand"}`,
    `Model: ${clean(model, 300) || "Unknown model"}`,
  ].join("\n");
}

function budgetLine(kind) {
  const { min, max } = WORD_BUDGETS[kind];
  return `HARD LIMIT: ${min}–${max} words total, headings included. Never exceed ${max} words. No introduction, no closing summary, do not repeat the problem, no extra sections or follow-up questions.`;
}

const EMERGENCY_RULE =
  "Emergency exception: if there is immediate danger (fire, gas leak, electric shock, smoke, sparks, burning smell, flooding near electrics, swollen/damaged battery), put the **Safety** line first, then the remaining headings in order, still within the word budget, and do not suggest any step that keeps using the device.";

// Text diagnosis and media diagnosis share this format. mediaType is
// "image" / "video" when media was uploaded, otherwise null.
function buildDiagnosisPrompt({
  category,
  device,
  brand,
  model,
  problem,
  language,
  mediaType,
} = {}) {
  const mediaNote = mediaType
    ? `\nBase the answer on the uploaded ${mediaType === "video" ? "video frames" : "image"} plus the description. Describe only what is visibly supported; a video is a few extracted frames, so do not claim to have heard or analysed its audio.`
    : "";
  return `${formatDeviceDescription({ category, device, brand, model })}

Reported problem:
${clean(problem, 5000) || "No additional description provided."}
${mediaNote}
${languageInstruction(language)}

Reply in exactly this format (translate the headings into the answer language), each heading on its own line:
**Likely cause:** 2-3 lines naming the most likely cause and briefly why it produces these symptoms, without claiming certainty.
**Severity & cost:** one line: Low, Medium, High, or Critical severity, then one rough ₹ range for the likely repair (parts/labour if known), labelled rough; if no reasonable estimate is possible, say so in this line.
**Difficulty & time:** one line: Easy, Moderate, or Hard for a careful beginner, plus a realistic time range for the safe steps below.
**Tools you may need:** one short line listing only simple tools/materials for the steps below, or say none.
**Try this:** 5-6 numbered safe steps, one per line, each 1-2 short lines, ordered from simplest check to next check; include what result to expect or what to observe after key steps.
**Safety:** 1-2 lines with the specific precautions for this device/problem.
**Call a technician if:** 1-2 lines naming the warning signs that mean stop and get professional help.

${EMERGENCY_RULE}
${budgetLine("diagnosis")}`;
}

function buildPartsPrompt({
  category,
  brand,
  model,
  problem,
  language,
  mediaType,
} = {}) {
  const mediaNote = mediaType
    ? `\nIdentify the part from the uploaded ${mediaType === "video" ? "video frames" : "image"}; a video is a few extracted frames, so do not claim to have heard or analysed its audio.`
    : "";
  return `${formatDeviceDescription({ category, brand, model })}

User's description:
${clean(problem, 5000) || "No additional description provided."}
${mediaNote}
${languageInstruction(language)}

Reply in exactly this format (translate the headings into the answer language), each heading on its own line:
**Likely part:** 2-3 lines with the component's likely name, identifying features, and what is visibly supported; if the image is unclear, say identification is uncertain. Never invent an exact part number or guarantee compatibility.
**Purpose:** 1-2 lines on what the part normally does and symptoms when it fails.
**To confirm compatibility:** the model/part information needed before buying.
**Compatibility checklist:** 3 short numbered checks to complete before ordering (exact model/variant, connector or size, and any rating/spec that must match), without inventing values.
**Rough cost:** one rough ₹ range if reasonably possible, labelled rough; otherwise say an estimate is not possible yet.
**Safety:** 1-2 lines, including whether a technician should fit it.

${EMERGENCY_RULE}
${budgetLine("parts")}`;
}

function buildHealthPrompt({
  device = {},
  checkpointDay,
  problem,
  language,
} = {}) {
  return `You are analysing a device for RepairMate's Machine Health Monitoring feature, using only the visible evidence in the uploaded image or extracted video frames.

${formatDeviceDescription(device)}
Checkpoint: Day ${checkpointDay}

User's observations:
${clean(problem, 5000) || "No additional observations provided."}

${languageInstruction(language)}

Reply in exactly this format (translate the headings into the answer language), each heading on its own line:
**Visible condition:** 2-3 lines on what can actually be seen.
**Concerns:** visible wear, cracks, corrosion, damage, or leakage and why each matters, or say none is visible.
**Do now:** at most 4 short numbered safe actions, one per line.
**What to watch next:** 2-3 specific visible changes or symptoms to monitor before the next checkpoint, and which change means seek service sooner.
**Next checkpoint:** what to photograph/check then so it can be compared fairly.
**Limitation:** one line on what cannot be determined from these images.

Do not invent previous observations or claim a change without an earlier record. Do not claim to analyse audio or internal components from external images.
${EMERGENCY_RULE}
${budgetLine("health")}`;
}

function buildComparisonPrompt({ checkpoints = [], language } = {}) {
  const reports = checkpoints
    .map(
      (record) =>
        `DAY ${record.checkpoint_day}:\n${clean(record.observations, 4000)}`
    )
    .join("\n\n");
  return `You are comparing RepairMate machine health reports for the same device. You are comparing written AI observations, not the original images.

${reports}

${languageInstruction(language)}

Reply in exactly this format (translate the headings into the answer language), each heading on its own line:
**Changes:** 2-3 lines on what appears different between the reports, tied to checkpoint days.
**Concerns:** any deterioration the reports support, or say none is supported.
**Stable / unknown:** what appears unchanged or cannot be assessed from the reports.
**What to watch next:** 2-3 specific changes or symptoms to monitor, and which change means seek service sooner.
**Next steps:** at most 4 short numbered safe steps, one per line.

Do not claim a physical change unless the reports support it. State when evidence is insufficient. Do not infer internal mechanical condition or audio changes.
${budgetLine("comparison")}`;
}

module.exports = {
  SUPPORTED_LANGUAGES,
  SYSTEM_PROMPT,
  WORD_BUDGETS,
  TOKEN_BUDGETS,
  normaliseLanguage,
  languageInstruction,
  formatDeviceDescription,
  buildDiagnosisPrompt,
  buildPartsPrompt,
  buildHealthPrompt,
  buildComparisonPrompt,
};
