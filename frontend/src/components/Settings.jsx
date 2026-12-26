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

export default function Settings({ user, language, onChangeLanguage, onAccountDeleted }) {
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  async function handleDeleteAccount(event) {
    event.preventDefault();
    setError("");
    if (confirmText.trim().toUpperCase() !== "DELETE") {
      setError("Type DELETE to confirm account deletion.");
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
        throw new Error(data.error || "Could not delete your account.");
      }
      clearSession();
      onAccountDeleted();
    } catch (err) {
      setError(err.message || "Could not delete your account. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="rm2-stagger rm2-settings">
      <div className="rm2-page-head">
        <div>
          <p className="rm2-eyebrow">Account</p>
          <h2>Settings</h2>
          <p className="rm2-sub">Profile, language, legal information and account controls.</p>
        </div>
      </div>

      <section className="rm2-panel">
        <h3 className="rm2-panel-title">Profile</h3>
        <dl className="rm2-settings-list">
          <div>
            <dt>Name</dt>
            <dd>{user?.name || "—"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user?.email || "—"}</dd>
          </div>
        </dl>
        <label className="rm2-field">
          <span className="rm2-label">Language</span>
          <select
            className="rm2-select"
            value={language}
            onChange={(event) => onChangeLanguage(event.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
        </label>
      </section>

      <section className="rm2-panel">
        <h3 className="rm2-panel-title">Privacy, terms and support</h3>
        <div className="rm2-settings-links">
          <a href="/privacy" className="rm2-settings-link">
            <ShieldCheck size={17} aria-hidden="true" />
            <span><strong>Privacy Policy</strong><small>What we collect and who processes it</small></span>
          </a>
          <a href="/terms" className="rm2-settings-link">
            <FileText size={17} aria-hidden="true" />
            <span><strong>Terms of Service</strong><small>AI safety, accounts and liability</small></span>
          </a>
          <a href="/delete-account" className="rm2-settings-link">
            <Trash2 size={17} aria-hidden="true" />
            <span><strong>Account deletion information</strong><small>What deletion removes and web request route</small></span>
          </a>
          {SUPPORT_EMAIL && (
            <a href={`mailto:${SUPPORT_EMAIL}`} className="rm2-settings-link">
              <Mail size={17} aria-hidden="true" />
              <span><strong>Contact support</strong><small>{SUPPORT_EMAIL}</small></span>
            </a>
          )}
        </div>
        {!SUPPORT_EMAIL && (
          <p className="rm2-hint">
            Support contact is shown on our Google Play store listing.
          </p>
        )}
      </section>

      <section className="rm2-panel rm2-danger-zone">
        <h3 className="rm2-panel-title">
          <AlertTriangle size={18} aria-hidden="true" /> Danger zone
        </h3>
        <p className="rm2-panel-sub">
          Permanently delete your account, registered devices, repair
          history, Machine Health records and AI reports. This cannot be
          undone.
        </p>

        {!showDelete ? (
          <button
            type="button"
            className="rm2-btn rm2-btn-danger"
            onClick={() => setShowDelete(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete account
          </button>
        ) : (
          <form onSubmit={handleDeleteAccount} className="rm2-delete-form">
            <label className="rm2-field">
              <span className="rm2-label">
                <Lock size={14} aria-hidden="true" /> Password (password accounts)
              </span>
              <input
                type="password"
                className="rm2-input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Leave blank only if you signed up with Google"
              />
            </label>
            <label className="rm2-field">
              <span className="rm2-label">Type DELETE to confirm</span>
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
                {deleting ? "Deleting..." : "Permanently delete my account"}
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
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
