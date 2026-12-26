import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLanguage } from "../i18n/useLanguage";
import { summariseAiText } from "./aiSummary";

// Summary-first rendering for AI output. New backend prompts already return
// a short structured summary; this also tames old saved long diagnoses:
// show the opening + severity/cost + safety/technician lines, and put the
// full text behind "Show details".

const markdownComponents = {
  table: ({ children }) => (
    <div className="rm2-table-wrap">
      <table>{children}</table>
    </div>
  ),
};

export default function AiResult({ text }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const { summary, full, hasDetails } = useMemo(() => summariseAiText(text), [text]);

  if (!text) return null;

  return (
    <div className="rm2-ai-result">
      <div className="rm2-markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {expanded ? full : summary}
        </ReactMarkdown>
      </div>
      {hasDetails && (
        <button
          type="button"
          className="rm2-btn rm2-btn-ghost rm2-ai-details-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? (
            <ChevronUp size={16} aria-hidden="true" />
          ) : (
            <ChevronDown size={16} aria-hidden="true" />
          )}
          {expanded ? t("hideDetails") : t("showDetails")}
        </button>
      )}
    </div>
  );
}
