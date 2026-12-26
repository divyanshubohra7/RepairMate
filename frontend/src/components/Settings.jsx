import { useState } from "react";
import {
  AlertTriangle,
  FileText,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { API_BASE, SUPPORT_EMAIL, authFetch, clearSession } from "../api";
import { useLanguage } from "../i18n/useLanguage";
import { localiseApiError, localiseCaughtError } from "../i18n/errors";
import FeedbackForm from "./FeedbackForm";

export default function Settings({ user, onAccountDeleted }) {
  const { language, changeLanguage, t } = useLanguage();
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  async function handleDeleteAccount(event) {
    event.preventDefault();
    setError("");
    if (confirmText.trim().toUpperCase() !== "DELETE") {
      setError(t("typeDeleteError"));
      return;
    }
    setDeleting(true);
    try {
      const response = await authFetch(`${API_BASE}/api/account`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirm: "DELETE" }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errDeleteAccountFailed"));
      }
      clearSession();
      onAccountDeleted();
    } catch (err) {
      setError(localiseCaughtError(language, err, "errDeleteAccountFailed"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="rm2-stagger rm2-settings">
      <div className="rm2-page-head">
        <div>
          <p className="rm2-eyebrow">{t("account")}</p>
          <h2>{t("settings")}</h2>
          <p className="rm2-sub">{t("settingsSub")}</p>
        </div>
      </div>

      <section className="rm2-panel">
        <h3 className="rm2-panel-title">{t("profile")}</h3>
        <dl className="rm2-settings-list">
          <div>
            <dt>{t("name")}</dt>
            <dd>{user?.name || "—"}</dd>
          </div>
          <div>
            <dt>{t("email")}</dt>
            <dd>{user?.email || "—"}</dd>
          </div>
        </dl>
        <label className="rm2-field">
          <span className="rm2-label">{t("language")}</span>
          <select
            className="rm2-select"
            value={language}
            onChange={(event) => changeLanguage(event.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
        </label>
      </section>

      <FeedbackForm />

      <section className="rm2-panel">
        <h3 className="rm2-panel-title">{t("privacyTermsSupport")}</h3>
        <div className="rm2-settings-links">
          <a href="/privacy" className="rm2-settings-link">
            <ShieldCheck size={17} aria-hidden="true" />
            <span><strong>{t("privacyPolicy")}</strong><small>{t("privacyLinkSub")}</small></span>
          </a>
          <a href="/terms" className="rm2-settings-link">
            <FileText size={17} aria-hidden="true" />
            <span><strong>{t("termsOfService")}</strong><small>{t("termsLinkSub")}</small></span>
          </a>
          <a href="/delete-account" className="rm2-settings-link">
            <Trash2 size={17} aria-hidden="true" />
            <span><strong>{t("deletionInfoTitle")}</strong><small>{t("deletionInfoSub")}</small></span>
          </a>
          {SUPPORT_EMAIL && (
            <a href={`mailto:${SUPPORT_EMAIL}`} className="rm2-settings-link">
              <Mail size={17} aria-hidden="true" />
              <span><strong>{t("contactSupport")}</strong><small>{SUPPORT_EMAIL}</small></span>
            </a>
          )}
        </div>
        {!SUPPORT_EMAIL && (
          <p className="rm2-hint">
            {t("supportOnListing")}
          </p>
        )}
      </section>

      <section className="rm2-panel rm2-danger-zone">
        <h3 className="rm2-panel-title">
          <AlertTriangle size={18} aria-hidden="true" /> {t("dangerZone")}
        </h3>
        <p className="rm2-panel-sub">
{t("dangerZoneDesc")}
        </p>

        {!showDelete ? (
          <button
            type="button"
            className="rm2-btn rm2-btn-danger"
            onClick={() => setShowDelete(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            {t("deleteAccount")}
          </button>
        ) : (
          <form onSubmit={handleDeleteAccount} className="rm2-delete-form">
            <label className="rm2-field">
              <span className="rm2-label">
                <Lock size={14} aria-hidden="true" /> {t("passwordAccountsLabel")}
              </span>
              <input
                type="password"
                className="rm2-input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder={t("passwordGooglePlaceholder")}
              />
            </label>
            <label className="rm2-field">
              <span className="rm2-label">{t("typeDeleteConfirm")}</span>
              <input
                type="text"
                className="rm2-input"
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                autoComplete="off"
                placeholder="DELETE"
              />
            </label>
            {error && <p className="rm2-alert-error" role="alert">{error}</p>}
            <div className="rm2-head-actions">
              <button
                type="submit"
                className="rm2-btn rm2-btn-danger"
                disabled={deleting}
              >
                {deleting ? (
                  <LoaderCircle size={16} className="rm2-spin" aria-hidden="true" />
                ) : (
                  <Trash2 size={16} aria-hidden="true" />
                )}
                {deleting ? t("deleting") : t("permanentlyDelete")}
              </button>
              <button
                type="button"
                className="rm2-btn rm2-btn-ghost"
                disabled={deleting}
                onClick={() => {
                  setShowDelete(false);
                  setError("");
                  setPassword("");
                  setConfirmText("");
                }}
              >
                {t("cancel")}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
