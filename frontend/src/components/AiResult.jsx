import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Eye,
  Gauge,
  HelpCircle,
  ListChecks,
  PackageSearch,
  PhoneCall,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wallet,
  Wrench,
} from "lucide-react";
import { useLanguage } from "../i18n/useLanguage";
import { summariseAiText } from "./aiSummary";
import { extractAiStats, parseAiSections, parseStepItems } from "./aiSections";

// Visual rendering for structured AI answers: icon section cards,
// severity/cost/difficulty/time stat chips, numbered step timeline and
// a highlighted safety card. Old or unstructured saved answers fall
// back to summary-first markdown with "Show details".

const markdownComponents = {
  table: ({ children }) => (
    <div className="rm2-table-wrap">
      <table>{children}</table>
    </div>
  ),
};

const SECTION_ICONS = {
  cause: Search,
  severity: Gauge,
  difficulty: Clock,
  tools: Wrench,
  steps: ListChecks,
  safety: ShieldAlert,
  technician: PhoneCall,
  part: PackageSearch,
  purpose: HelpCircle,
  checklist: ClipboardCheck,
  compatibility: ClipboardCheck,
  cost: Wallet,
  condition: Eye,
  concerns: AlertTriangle,
  watch: Eye,
  checkpoint: ClipboardCheck,
  limitation: HelpCircle,
  changes: TrendingUp,
  stable: ShieldAlert,
  other: Sparkles,
};

function Markdown({ children }) {
  return (
    <div className="rm2-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

function SectionCard({ section }) {
  const Icon = SECTION_ICONS[section.type] || Sparkles;
  const steps =
    section.type === "steps" || section.type === "checklist"
      ? parseStepItems(section.body)
      : [];
  return (
    <section
      className={`rm2-ai-card rm2-ai-card-${section.type}${
        section.type === "safety" ? " is-safety" : ""
      }`}
    >
      <h4 className="rm2-ai-card-head">
        <span className="rm2-ai-card-icon" aria-hidden="true">
          <Icon size={17} />
        </span>
        {section.heading}
      </h4>
      {steps.length > 0 ? (
        <ol className="rm2-ai-steps">
          {steps.map((step, index) => (
            <li key={index}>
              <span className="rm2-ai-step-num" aria-hidden="true">
                {index + 1}
              </span>
              <span>
                <Markdown>{step}</Markdown>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <Markdown>{section.body}</Markdown>
      )}
    </section>
  );
}

export default function AiResult({ text }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const { summary, full, hasDetails } = useMemo(() => summariseAiText(text), [text]);
  const visible = expanded ? full : summary;
  const sections = useMemo(() => parseAiSections(visible), [visible]);
  const stats = useMemo(
    () => (sections ? extractAiStats(sections) : {}),
    [sections]
  );

  if (!text) return null;

  const severityKey = stats.severity
    ? `severity${stats.severity[0].toUpperCase()}${stats.severity.slice(1)}`
    : null;
  const difficultyKey = stats.difficulty
    ? `difficulty${stats.difficulty[0].toUpperCase()}${stats.difficulty.slice(1)}`
    : null;

  return (
    <div className="rm2-ai-result">
      {sections ? (
        <>
          {(stats.severity || stats.cost || stats.difficulty || stats.time) && (
            <div className="rm2-ai-stats">
              {stats.severity && (
                <span className={`rm2-ai-stat severity-${stats.severity}`}>
                  <Gauge size={15} aria-hidden="true" />
                  <span>
                    <small>{t("aiSeverity")}</small>
                    <strong>{t(severityKey)}</strong>
                  </span>
                </span>
              )}
              {stats.cost && (
                <span className="rm2-ai-stat">
                  <Wallet size={15} aria-hidden="true" />
                  <span>
                    <small>{t("aiEstimatedCost")}</small>
                    <strong>{stats.cost}</strong>
                  </span>
                </span>
              )}
              {stats.difficulty && (
                <span className="rm2-ai-stat">
                  <Wrench size={15} aria-hidden="true" />
                  <span>
                    <small>{t("aiDifficulty")}</small>
                    <strong>{t(difficultyKey)}</strong>
                  </span>
                </span>
              )}
              {stats.time && (
                <span className="rm2-ai-stat">
                  <Clock size={15} aria-hidden="true" />
                  <span>
                    <small>{t("aiTimeNeeded")}</small>
                    <strong>{stats.time}</strong>
                  </span>
                </span>
              )}
            </div>
          )}
          <div className="rm2-ai-cards">
            {sections.map((section, index) => (
              <SectionCard key={`${section.type}-${index}`} section={section} />
            ))}
          </div>
        </>
      ) : (
        <Markdown>{visible}</Markdown>
      )}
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
