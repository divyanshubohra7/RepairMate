// i18n completeness check:
// 1. en/hi/kn must have identical key sets.
// 2. Audit JSX for remaining hardcoded English user-visible strings
//    (excluding brand/technical constants, class names, URLs, option values
//    that are stored/sent in English and displayed via label helpers).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { translations } from "../src/i18n/translations.js";
import { CODE_KEYS, MESSAGE_KEYS } from "../src/i18n/errors.js";

const langs = ["en", "hi", "kn"];
const keySets = Object.fromEntries(
  langs.map((lang) => [lang, new Set(Object.keys(translations[lang]))])
);
let failed = false;
for (const lang of langs) {
  console.log(`${lang}: ${keySets[lang].size} keys`);
}
for (const lang of ["hi", "kn"]) {
  const missing = [...keySets.en].filter((k) => !keySets[lang].has(k));
  const extra = [...keySets[lang]].filter((k) => !keySets.en.has(k));
  if (missing.length || extra.length) {
    failed = true;
    console.log(`${lang} missing: ${missing.join(", ") || "none"}`);
    console.log(`${lang} extra: ${extra.join(", ") || "none"}`);
  }
}
// Empty values are failures too.
for (const lang of langs) {
  const empty = Object.entries(translations[lang])
    .filter(([, v]) => !String(v).trim())
    .map(([k]) => k);
  if (empty.length) {
    failed = true;
    console.log(`${lang} empty values: ${empty.join(", ")}`);
  }
}

// Hardcoded-string audit.
const ALLOWED = new Set([
  "RepairMate", "English", "हिन्दी", "ಕನ್ನಡ", "DELETE", "Groq", "Google",
  "OpenStreetMap", "Bengaluru", "AI", "MB", "PC", "AC", "BLDC",
]);
const BRAND_OR_TECH =
  /^(Apple|Samsung|Google|OnePlus|Xiaomi|Motorola|Nothing|Dell|HP|Lenovo|ASUS|Acer|MSI|Sony|Bose|JBL|Microsoft|Nintendo|LG|Canon|Logitech|Whirlpool|Bosch|IFB|Haier|Daikin|Voltas|Crompton|Havells|Orient|Usha|Kirloskar|CRI|Symphony|Bajaj|Garmin|Other|Custom)$/;

function jsxFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return jsxFiles(path);
    return path.endsWith(".jsx") ? [path] : [];
  });
}

const findings = [];
for (const file of jsxFiles(new URL("../src", import.meta.url).pathname)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    // JSX text nodes: >Some words<
    for (const match of line.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) {
      const text = match[1].trim();
      if (text.length < 3 || ALLOWED.has(text) || BRAND_OR_TECH.test(text)) continue;
      if (/^[\d\s·—–-]+$/.test(text)) continue;
      findings.push(`${file.split("/src/")[1]}:${index + 1} JSX text: ${text}`);
    }
    // placeholder/title/aria-label string literals
    for (const match of line.matchAll(
      /(?:placeholder|title|aria-label)="([^"]*[A-Za-z][^"]*)"/g
    )) {
      findings.push(
        `${file.split("/src/")[1]}:${index + 1} attribute: ${match[1]}`
      );
    }
  });
}

// Referenced-key audit: every key passed to t()/translate(), every
// localise* fallback, and every error-code/message mapping target must
// exist in all languages. This is the check that would have caught the
// 2026-12-26 "aiEmpty" raw-key banner (CODE_KEYS pointed at keys that
// did not exist, and t() returned the key itself).
const referenced = new Map(); // key -> first location
function noteKey(key, where) {
  if (key && !referenced.has(key)) referenced.set(key, where);
}
for (const [code, key] of Object.entries(CODE_KEYS)) noteKey(key, `errors.js CODE_KEYS.${code}`);
for (const key of Object.values(MESSAGE_KEYS)) noteKey(key, "errors.js MESSAGE_KEYS");
function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(jsx|js)$/.test(path) && !path.includes("/i18n/translations")
      ? [path]
      : [];
  });
}
for (const file of sourceFiles(new URL("../src", import.meta.url).pathname)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    const where = `${file.split("/src/")[1]}:${index + 1}`;
    for (const m of line.matchAll(/\b(?:t|translate)\(\s*"([A-Za-z][A-Za-z0-9]*)"/g)) {
      noteKey(m[1], where);
    }
    for (const m of line.matchAll(/localise(?:Api|Caught)Error\([^)]*,\s*"([A-Za-z][A-Za-z0-9]*)"\s*\)/g)) {
      noteKey(m[1], where);
    }
  });
}
const missingReferenced = [...referenced.entries()].filter(
  ([key]) => !keySets.en.has(key) || !keySets.hi.has(key) || !keySets.kn.has(key)
);
console.log(`\nReferenced translation keys checked: ${referenced.size}`);
if (missingReferenced.length) {
  failed = true;
  for (const [key, where] of missingReferenced) {
    console.log(`  MISSING KEY "${key}" referenced at ${where}`);
  }
}

console.log(`\nHardcoded user-visible strings remaining: ${findings.length}`);
for (const finding of findings) console.log(`  ${finding}`);

if (failed) {
  console.error("\nFAIL: translation key parity/referenced-key check failed");
  process.exit(1);
}
console.log("\nPASS: en/hi/kn key parity");
