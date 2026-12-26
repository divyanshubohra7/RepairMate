// Summary extraction for AI output (see AiResult.jsx).

const WORD_BUDGET = 300;

function wordCount(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

// Split markdown into blocks at headings / bold-label lines / blank lines,
// keeping lists together.
function splitBlocks(markdown) {
  const lines = String(markdown || "").split("\n");
  const blocks = [];
  let current = [];
  const flush = () => {
    const text = current.join("\n").trim();
    if (text) blocks.push(text);
    current = [];
  };
  for (const line of lines) {
    const isHeading = /^#{1,6}\s/.test(line) || /^\*\*[^*]+\*\*:?\s*$/.test(line.trim());
    if (isHeading && current.length) flush();
    if (line.trim() === "") {
      // Blank line ends a paragraph but not a list.
      const last = current[current.length - 1] || "";
      if (!/^\s*([-*+]|\d+[.)])\s/.test(last)) flush();
      continue;
    }
    current.push(line);
  }
  flush();
  return blocks;
}

const IMPORTANT_RE =
  /(safety|technician|professional|emergency|severity|cost|₹|सुरक्षा|तकनीशियन|पेशेवर|आपातकाल|गंभीरता|लागत|ಸುರಕ್ಷತೆ|ತಂತ್ರಜ್ಞ|ವೃತ್ತಿಪರ|ತುರ್ತು|ತೀವ್ರತೆ|ವೆಚ್ಚ)/i;

function truncateList(block, maxItems = 6) {
  const lines = block.split("\n");
  const items = lines.filter((l) => /^\s*([-*+]|\d+[.)])\s/.test(l));
  if (items.length <= maxItems) return block;
  let seen = 0;
  return lines
    .filter((l) => {
      if (/^\s*([-*+]|\d+[.)])\s/.test(l)) {
        seen += 1;
        return seen <= maxItems;
      }
      return seen <= maxItems;
    })
    .join("\n");
}

export function summariseAiText(markdown) {
  let full = String(markdown || "").trim();
  // Some stored results contain literal \n sequences instead of newlines.
  if (!full.includes("\n") && full.includes("\\n")) {
    full = full.replace(/\\n/g, "\n");
  }
  if (!full || wordCount(full) <= WORD_BUDGET) {
    return { summary: full, full, hasDetails: false };
  }
  const blocks = splitBlocks(full);
  const chosen = [];
  let words = 0;
  for (const block of blocks) {
    const trimmed = truncateList(block);
    const blockWords = wordCount(trimmed);
    const important = IMPORTANT_RE.test(block);
    if (chosen.length === 0 || important || words + blockWords <= WORD_BUDGET) {
      if (!chosen.includes(trimmed)) {
        chosen.push(trimmed);
        words += blockWords;
      }
    }
    if (words >= WORD_BUDGET && chosen.length > 1) {
      // Still scan remaining blocks for safety/cost lines below.
      continue;
    }
  }
  // Safety/cost blocks must never be hidden behind the toggle.
  for (const block of blocks) {
    const trimmed = truncateList(block);
    if (IMPORTANT_RE.test(block) && !chosen.includes(trimmed)) {
      chosen.push(trimmed);
    }
  }
  const summary = chosen.join("\n\n");
  return { summary, full, hasDetails: summary.length < full.length };
}

