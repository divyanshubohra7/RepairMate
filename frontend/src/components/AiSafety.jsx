import { useState } from "react";
import { AlertTriangle, CheckCircle2, Flag, LoaderCircle, ShieldAlert } from "lucide-react";
import { API_BASE, authFetch } from "../api";

const REPORT_REASONS = [
  { value: "unsafe", label: "Unsafe or dangerous advice" },
  { value: "wrong", label: "Wrong or misleading" },
  { value: "offensive", label: "Offensive content" },
  { value: "other", label: "Something else" },
];

export function AiDisclosure({ compact = false }) {
  return (
    <div className="rm2-ai-disclosure" role="note">
      <ShieldAlert size={17} aria-hidden="true" />
      <p>
        <strong>AI guidance, not a professional inspection.</strong>{" "}
        {compact
          ? "Results can be wrong. "
          : "Your problem text and any photo/video you submit are sent to our AI provider (Groq) to generate this result, which can be wrong or incomplete. "}
        Stop and call a qualified technician for electrical, gas, smoke,
        sparks, burning smells or water-near-electricity hazards. See our{" "}
        <a href="/privacy">Privacy Policy</a>.
      </p>
    </div>
  );
}

export function AiReportButton({ context, output }) {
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
        throw new Error(data.error || "Could not send the report.");
      }
      setStatus("Thanks — your report was sent to the RepairMate team.");
      setOpen(false);
      setNote("");
    } catch (err) {
      setError(err.message || "Could not send the report. Please try again.");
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
          Report this AI result
        </button>
      ) : (
        <form onSubmit={submitReport} className="rm2-ai-report-form">
          <p className="rm2-label">
            <AlertTriangle size={15} aria-hidden="true" /> Report this AI result
          </p>
          <label className="rm2-field">
            <span className="rm2-label">Reason</span>
            <select
              className="rm2-select"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              {REPORT_REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="rm2-field">
            <span className="rm2-label">Details (optional)</span>
            <textarea
              className="rm2-textarea"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What was wrong or unsafe about this result?"
            />
          </label>
          <p className="rm2-hint">
            The report includes the reason, your note and an excerpt of this
            AI result so we can review it.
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
              {sending ? "Sending..." : "Send report"}
            </button>
            <button
              type="button"
              className="rm2-btn rm2-btn-ghost"
              onClick={() => setOpen(false)}
              disabled={sending}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
