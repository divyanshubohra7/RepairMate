import { useState } from "react";
import { AlertTriangle, CheckCircle2, Flag, LoaderCircle, ShieldAlert } from "lucide-react";
import { API_BASE, authFetch } from "../api";
import { useLanguage } from "../i18n/useLanguage";
import { localiseApiError, localiseCaughtError } from "../i18n/errors";

const REPORT_REASONS = [
  { value: "unsafe", labelKey: "reportReasonUnsafe" },
  { value: "wrong", labelKey: "reportReasonWrong" },
  { value: "offensive", labelKey: "reportReasonOffensive" },
  { value: "other", labelKey: "reportReasonOther" },
];

export function AiDisclosure({ compact = false }) {
  const { t } = useLanguage();
  return (
    <div className="rm2-ai-disclosure" role="note">
      <ShieldAlert size={17} aria-hidden="true" />
      <p>
        <strong>{t("aiDisclosureTitle")}</strong>{" "}
        {compact ? `${t("aiDisclosureCompact")} ` : `${t("aiDisclosureFull")} `}
        {t("aiDisclosureHazard")}{" "}
        <a href="/privacy">{t("privacyPolicy")}</a>.
      </p>
    </div>
  );
}

export function AiReportButton({ context, output }) {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("unsafe");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submitReport(event) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await authFetch(`${API_BASE}/api/ai-reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason,
          note: note.trim(),
          context: String(context || "ai-result").slice(0, 120),
          output_excerpt: String(output || "").slice(0, 2000),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errReportFailed"));
      }
      setStatus(t("reportThanks"));
      setOpen(false);
      setNote("");
    } catch (err) {
      setError(localiseCaughtError(language, err, "errReportFailed"));
    } finally {
      setSending(false);
    }
  }

  if (status) {
    return (
      <p className="rm2-ai-report-done" role="status">
        <CheckCircle2 size={16} aria-hidden="true" /> {status}
      </p>
    );
  }

  return (
    <div className="rm2-ai-report">
      {!open ? (
        <button
          type="button"
          className="rm2-btn rm2-btn-ghost rm2-ai-report-btn"
          onClick={() => setOpen(true)}
          aria-expanded="false"
        >
          <Flag size={15} aria-hidden="true" />
          {t("reportAiResult")}
        </button>
      ) : (
        <form onSubmit={submitReport} className="rm2-ai-report-form">
          <p className="rm2-label">
            <AlertTriangle size={15} aria-hidden="true" /> {t("reportAiResult")}
          </p>
          <label className="rm2-field">
            <span className="rm2-label">{t("reportReason")}</span>
            <select
              className="rm2-select"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {REPORT_REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {t(item.labelKey)}
                </option>
              ))}
            </select>
          </label>
          <label className="rm2-field">
            <span className="rm2-label">{t("reportDetails")}</span>
            <textarea
              className="rm2-textarea"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t("reportDetailsPlaceholder")}
            />
          </label>
          <p className="rm2-hint">
{t("reportIncludesHint")}
          </p>
          {error && (
            <p className="rm2-alert-error" role="alert">{error}</p>
          )}
          <div className="rm2-head-actions">
            <button
              type="submit"
              className="rm2-btn rm2-btn-primary"
              disabled={sending}
            >
              {sending ? (
                <LoaderCircle size={16} className="rm2-spin" aria-hidden="true" />
              ) : (
                <Flag size={16} aria-hidden="true" />
              )}
              {sending ? t("sending") : t("sendReport")}
            </button>
            <button
              type="button"
              className="rm2-btn rm2-btn-ghost"
              onClick={() => setOpen(false)}
              disabled={sending}
            >
              {t("cancel")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
