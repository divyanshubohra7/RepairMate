import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { CheckCircle2, LoaderCircle, MessageSquareHeart, Send, Star } from "lucide-react";
import { API_BASE, authFetch, isNativeApp } from "../api";
import { useLanguage } from "../i18n/useLanguage";
import { localiseApiError, localiseCaughtError } from "../i18n/errors";
import { formatNumber } from "../i18n/translations";

const CATEGORIES = [
  ["bug", "feedbackCatBug"],
  ["feature", "feedbackCatFeature"],
  ["ai_quality", "feedbackCatAi"],
  ["other", "feedbackCatOther"],
];
const MAX_MESSAGE = 2000;

function platform() {
  if (!isNativeApp()) return "web";
  try {
    const value = Capacitor.getPlatform();
    return value === "android" || value === "ios" ? value : "other";
  } catch {
    return "other";
  }
}

export default function FeedbackForm() {
  const { language, t } = useLanguage();
  const [category, setCategory] = useState("other");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState("");
  const [contactOk, setContactOk] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!rating) {
      setError(t("errFeedbackRating"));
      return;
    }
    if (message.trim().length < 3) {
      setError(t("errFeedbackMessage"));
      return;
    }
    setSending(true);
    try {
      const response = await authFetch(`${API_BASE}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          rating,
          message: message.trim(),
          contactOk,
          language,
          platform: platform(),
          appVersion: import.meta.env.VITE_APP_VERSION || "1.0",
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errFeedbackFailed"));
      }
      setSent(true);
      setMessage("");
      setRating(0);
      setCategory("other");
    } catch (err) {
      setError(localiseCaughtError(language, err, "errFeedbackFailed"));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="rm2-panel">
      <h3 className="rm2-panel-title">
        <MessageSquareHeart size={18} aria-hidden="true" /> {t("feedbackTitle")}
      </h3>
      <p className="rm2-panel-sub">{t("feedbackSub")}</p>

      {sent ? (
        <>
          <p className="rm2-alert-success" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            {t("feedbackThanks")}
          </p>
          <button
            type="button"
            className="rm2-btn rm2-btn-secondary"
            onClick={() => setSent(false)}
          >
            {t("feedbackAgain")}
          </button>
        </>
      ) : (
        <form className="rm2-feedback-form" onSubmit={handleSubmit}>
          <div className="rm2-field">
            <span className="rm2-label">{t("feedbackCategory")}</span>
            <div className="rm2-feedback-cats" role="group" aria-label={t("feedbackCategory")}>
              {CATEGORIES.map(([value, key]) => (
                <button
                  key={value}
                  type="button"
                  className={`rm2-feedback-cat${category === value ? " is-active" : ""}`}
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </div>

          <div className="rm2-field">
            <span className="rm2-label">{t("feedbackRating")}</span>
            <div className="rm2-stars" role="radiogroup" aria-label={t("feedbackRating")}>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={t("feedbackRatingValue", {
                    rating: formatNumber(language, value),
                  })}
                  className={`rm2-star${(hoverRating || rating) >= value ? " is-on" : ""}`}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoverRating(value)}
                  onMouseLeave={() => setHoverRating(0)}
                  onFocus={() => setHoverRating(value)}
                  onBlur={() => setHoverRating(0)}
                >
                  <Star size={26} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <label className="rm2-field">
            <span className="rm2-label">{t("feedbackMessage")}</span>
            <textarea
              className="rm2-textarea"
              value={message}
              maxLength={MAX_MESSAGE}
              rows={4}
              placeholder={t("feedbackPlaceholder")}
              onChange={(event) => setMessage(event.target.value)}
            />
            <span className="rm2-feedback-meta">
              <span />
              <span>
                {t("feedbackChars", {
                  count: formatNumber(language, message.length),
                  max: formatNumber(language, MAX_MESSAGE),
                })}
              </span>
            </span>
          </label>

          <label className="rm2-toggle-row">
            <input
              type="checkbox"
              checked={contactOk}
              onChange={(event) => setContactOk(event.target.checked)}
            />
            <span className="rm2-toggle" aria-hidden="true" />
            <span className="rm2-toggle-text">
              <strong>{t("feedbackContact")}</strong>
              <small>{t("feedbackContactHint")}</small>
            </span>
          </label>

          {error && (
            <p className="rm2-alert-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="rm2-btn rm2-btn-primary" disabled={sending}>
            {sending ? (
              <LoaderCircle size={16} className="rm2-spin" aria-hidden="true" />
            ) : (
              <Send size={16} aria-hidden="true" />
            )}
            {sending ? t("feedbackSending") : t("feedbackSubmit")}
          </button>
        </form>
      )}
    </section>
  );
}
