// Parse structured AI answers (en/hi/kn bold headings) into visual
// sections for AiResult. Old/unstructured answers return null and the
// caller falls back to plain markdown rendering.

const SECTION_PATTERNS = [
  ["cause", /(likely cause|संभावित कारण|ಸಂಭವನೀಯ ಕಾರಣ)/i],
  ["severity", /(severity|गंभीरता|ತೀವ್ರತೆ)/i],
  ["difficulty", /(difficulty|कठिनाई|ಕಷ್ಟ)/i],
  ["tools", /(tools|उपकरण|औज़ार|औजार|ಉಪಕರಣ)/i],
  ["steps", /(try this|do now|next steps|यह आज़माएँ|यह आजमाएं|अभी करें|अगले कदम|ಇದನ್ನು ಪ್ರಯತ್ನಿಸಿ|ಈಗ ಮಾಡಿ|ಮುಂದಿನ ಹಂತ)/i],
  ["safety", /(safety|सुरक्षा|ಸುರಕ್ಷತೆ)/i],
  ["technician", /(technician|तकनीशियन|तकनीशियन को|ತಂತ್ರಜ್ಞ)/i],
  ["part", /(likely part|संभावित पार्ट|ಸಂಭವನೀಯ ಭಾಗ)/i],
  ["purpose", /(purpose|उद्देश्य|ಉದ್ದೇಶ)/i],
  ["checklist", /(compatibility checklist|अनुकूलता जाँच|ಹೊಂದಾಣಿಕೆ ಪರಿಶೀಲನೆ)/i],
  ["compatibility", /(confirm compatibility|अनुकूलता|ಹೊಂದಾಣಿಕೆ)/i],
  ["cost", /(rough cost|estimated cost|अनुमानित लागत|ಅಂದಾಜು ವೆಚ್ಚ)/i],
  ["condition", /(visible condition|दिखने वाली स्थिति|ಕಾಣುವ ಸ್ಥಿತಿ)/i],
  ["concerns", /(concerns|चिंताएँ|चिंता|ಕಾಳಜಿ)/i],
  ["watch", /(what to watch|क्या देखें|ಏನು ಗಮನಿಸಬೇಕು|ಗಮನಿಸಬೇಕಾದ)/i],
  ["checkpoint", /(next checkpoint|अगला चरण|ಮುಂದಿನ ಹಂತದ ಪರಿಶೀಲನೆ)/i],
  ["limitation", /(limitation|सीमा|ಮಿತಿ)/i],
  ["changes", /(changes|बदलाव|ಬದಲಾವಣೆ)/i],
  ["stable", /(stable|स्थिर|ಸ್ಥಿರ)/i],
];

function sectionType(heading) {
  for (const [type, pattern] of SECTION_PATTERNS) {
    if (pattern.test(heading)) return type;
  }
  return "other";
}

export function parseAiSections(markdown) {
  let text = String(markdown || "").trim();
  if (!text.includes("\n") && text.includes("\\n")) {
    text = text.replace(/\\n/g, "\n");
  }
  const lines = text.split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    const bold = line.trim().match(/^\*\*([^*]+)\*\*:?\s*(.*)$/);
    const hash = line.trim().match(/^#{1,4}\s+(.+?):?\s*$/);
    const heading = bold ? bold[1].trim().replace(/:$/, "") : hash?.[1]?.trim();
    if (heading) {
      current = {
        type: sectionType(heading),
        heading,
        body: bold?.[2]?.trim() || "",
      };
      sections.push(current);
    } else if (current) {
      current.body = `${current.body}\n${line}`.trim();
    } else if (line.trim()) {
      // Leading prose before the first heading: unstructured answer.
      return null;
    }
  }
  const recognised = sections.filter((s) => s.type !== "other");
  if (sections.length < 2 || recognised.length < 2) return null;
  return sections;
}

// \b is ASCII-only, so it never matches around Devanagari/Kannada
// words; use explicit non-letter boundaries instead.
const word = (alternatives) =>
  new RegExp(`(^|[^A-Za-z])(${alternatives})(?=$|[^A-Za-z])`, "i");

const SEVERITY_WORDS = [
  ["critical", word("critical|गंभीर|ಗಂಭೀರ")],
  ["high", word("high|अधिक|ಹೆಚ್ಚು")],
  ["medium", word("medium|moderate|मध्यम|ಮಧ್ಯಮ")],
  ["low", word("low|कम|ಕಡಿಮೆ")],
];

const DIFFICULTY_WORDS = [
  ["hard", word("hard|कठिन|ಕಷ್ಟ")],
  ["moderate", word("moderate|medium|मध्यम|ಮಧ್ಯಮ")],
  ["easy", word("easy|आसान|ಸುಲಭ")],
];

export function extractAiStats(sections) {
  const stats = {};
  const severitySection = sections.find((s) => s.type === "severity");
  if (severitySection) {
    for (const [level, pattern] of SEVERITY_WORDS) {
      if (pattern.test(severitySection.body)) {
        stats.severity = level;
        break;
      }
    }
    const cost = severitySection.body.match(/₹\s?[\d,]+(?:\s*[–—-]\s*₹?\s?[\d,]+)?/);
    if (cost) stats.cost = cost[0].replace(/\s+/g, " ");
  }
  const costSection = sections.find((s) => s.type === "cost");
  if (!stats.cost && costSection) {
    const cost = costSection.body.match(/₹\s?[\d,]+(?:\s*[–—-]\s*₹?\s?[\d,]+)?/);
    if (cost) stats.cost = cost[0].replace(/\s+/g, " ");
  }
  const difficultySection = sections.find((s) => s.type === "difficulty");
  if (difficultySection) {
    for (const [level, pattern] of DIFFICULTY_WORDS) {
      if (pattern.test(difficultySection.body)) {
        stats.difficulty = level;
        break;
      }
    }
    const time = difficultySection.body.match(
      /\d+\s*(?:–|-|to)?\s*\d*\s*(?:minutes?|mins?|hours?|hrs?|मिनट|घंटे|घंटा|ನಿಮಿಷ|ಗಂಟೆ)/i
    );
    if (time) stats.time = time[0].trim();
  }
  return stats;
}

export function parseStepItems(body) {
  const items = [];
  for (const line of String(body || "").split("\n")) {
    const match = line.trim().match(/^(?:\d+[.)]|[-*+])\s+(.+)$/);
    if (match) items.push(match[1].trim());
    else if (line.trim() && items.length) {
      items[items.length - 1] += ` ${line.trim()}`;
    }
  }
  return items;
}
