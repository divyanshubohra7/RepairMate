import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

import {
  Wrench,
  LoaderCircle,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Activity,
  Languages,
  CheckCircle2,
} from "lucide-react";

import { formatNumber } from "../i18n/translations";
import { useLanguage } from "../i18n/useLanguage";
import LanguageSwitcher from "../i18n/LanguageSwitcher";
import { localiseApiError, localiseCaughtError } from "../i18n/errors";
import { API_BASE, SUPPORT_EMAIL, isNativeApp, saveSession } from "../api";

export default function Login({ onLogin }) {
  const { language, t: translate } = useLanguage();
  const [mode, setMode] = useState("login");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const nativeApp = isNativeApp();


  const missingClientId = !import.meta.env.VITE_GOOGLE_CLIENT_ID;

  function switchMode(newMode) {
    setMode(newMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    if (mode === "register") {
      if (password !== confirmPassword) {
        setError(translate("passwordsDoNotMatch"));
        return;
      }

      if (password.length < 8) {
        setError(translate("passwordMinLength"));
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "register"
          ? "/api/auth/register"
          : "/api/auth/login";

      const body =
        mode === "register"
          ? { username, email, password }
          : { email, password };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errAuthFailed"));
      }

      saveSession(data.token, data.user);

      onLogin(data.user);

    } catch (err) {
setError(localiseCaughtError(language, err, "errConnect"));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          credential: credentialResponse.credential,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(localiseApiError(language, data, "errGoogleFailed"));
      }

      saveSession(data.token, data.user);

      onLogin(data.user);

    } catch (err) {
setError(localiseCaughtError(language, err, "signInFailed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="rm2-login">

      {/* SHOWCASE PANEL */}

      <section className="rm2-login-showcase">

        <div className="rm2-showcase-top">

          <div className="rm2-brand">

            <span className="rm2-brand-mark">
              <Wrench size={18} />
            </span>

            <span>
              <span className="rm2-brand-name">RepairMate</span>
              <span className="rm2-brand-sub">
                {translate("tagline")}
              </span>
            </span>

          </div>

        </div>

        <div className="rm2-showcase-body">

          <span className="rm2-chip rm2-showcase-eyebrow">
            <Sparkles size={14} />
            {translate("aiPoweredDeviceCare")}
          </span>

          <h1 className="rm2-showcase-title">
            <span>{translate("diagnoseIt")}</span>
            <span>{translate("fixIt")}</span>
            <span>{translate("trackIt")}</span>
          </h1>

          <p className="rm2-showcase-text">
{translate("tagline")} — {translate("showcaseText")}
          </p>

          <ul className="rm2-feature-list">

            <li className="rm2-feature">
              <span className="rm2-feature-icon">
                <Sparkles size={18} />
              </span>
              <span>
                <strong>{translate("featureAiTitle")}</strong>
                <span>
{translate("featureAiDesc")}
                </span>
              </span>
            </li>

            <li className="rm2-feature">
              <span className="rm2-feature-icon">
                <Activity size={18} />
              </span>
              <span>
                <strong>{translate("featureHealthTitle")}</strong>
                <span>
{translate("featureHealthDesc")}
                </span>
              </span>
            </li>

            <li className="rm2-feature">
              <span className="rm2-feature-icon">
                <Languages size={18} />
              </span>
              <span>
                <strong>English · हिन्दी · ಕನ್ನಡ</strong>
                <span>
                  {translate("featureLangDesc")}
                </span>
              </span>
            </li>

          </ul>

        </div>

        {/* FLOATING MINI-CARDS */}

        <div className="rm2-float-card a" aria-hidden="true">
          <span className="rm2-float-icon">
            <CheckCircle2 size={18} />
          </span>
          <span>
            <span className="rm2-float-title">{translate("floatDiagnosisReady")}</span>
            <span className="rm2-float-sub">{translate("floatBatteryHealth", { percent: formatNumber(language, 87) })}</span>
          </span>
        </div>

        <div className="rm2-float-card b" aria-hidden="true">
          <span className="rm2-float-icon">
            <Activity size={18} />
          </span>
          <span>
            <span className="rm2-float-title">{translate("floatMachineHealth")}</span>
            <span className="rm2-float-sub">
              {translate("floatCheckpointSaved", { day: formatNumber(language, 14) })}
            </span>
          </span>
        </div>

        <div className="rm2-float-card c" aria-hidden="true">
          <span className="rm2-float-icon">
            <Wrench size={18} />
          </span>
          <span>
<span className="rm2-float-title">{translate("floatPartIdentified")}</span>
            <span className="rm2-float-sub">{translate("floatChargingPort")}</span>
          </span>
        </div>

        <p className="rm2-showcase-foot">
{translate("showcaseFoot")}
        </p>

      </section>

      {/* LOGIN PANEL */}

      <section className="rm2-login-panel">

        <div className="rm2-login-form-wrap rm2-stagger">
          <LanguageSwitcher id="repairmate-language-login" />

          {/* MOBILE BRAND HEADER (shown by CSS on small screens) */}

          <div className="rm2-brand">

            <span className="rm2-brand-mark">
              <Wrench size={18} />
            </span>

            <span>
              <span className="rm2-brand-name">RepairMate</span>
              <span className="rm2-brand-sub">
                {translate("tagline")}
              </span>
            </span>

          </div>

          {/* HEADING */}

          <div className="rm2-login-head">

            <h2 className="rm2-login-title">
{mode === "login" ? translate("welcomeBack") : translate("createAccountTitle")}
            </h2>

            <p className="rm2-login-sub">
{mode === "login" ? translate("loginSubtitle") : translate("registerSubtitle")}
            </p>

          </div>

          {/* MODE SWITCH */}

          <div className="rm2-tabs">
            <span
              aria-hidden="true"
              className="rm2-tab-pill"
              style={{
                transform:
                  mode === "register"
                    ? "translateX(100%)"
                    : "translateX(0)",
              }}
            />

            <button
              type="button"
              onClick={() => switchMode("login")}
              aria-pressed={mode === "login"}
              className={
                mode === "login"
                  ? "rm2-tab-btn is-active"
                  : "rm2-tab-btn"
              }
            >
              {translate("signIn")}
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
              aria-pressed={mode === "register"}
              className={
                mode === "register"
                  ? "rm2-tab-btn is-active"
                  : "rm2-tab-btn"
              }
            >
              {translate("createAccount")}
            </button>

          </div>

          {/* FORM */}

          <form key={mode} onSubmit={handleSubmit}>

            {/* USERNAME */}

            {mode === "register" && (

              <div className="rm2-field">

                <label
                  className="rm2-label"
                  htmlFor="login-username"
                >
                  {translate("username")}
                </label>

                <div className="rm2-input-wrap">

                  <User size={18} className="rm2-input-icon" />

                  <input
                    id="login-username"
                    type="text"
                    placeholder={translate("usernamePlaceholder")}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="rm2-input"
                    minLength={3}
                    maxLength={30}
                    pattern="[a-zA-Z0-9_]+"
                    title={translate("usernameTitle")}
                    autoComplete="username"
                    required
                  />

                </div>

                <p className="rm2-hint">
                  {translate("usernameHint")}
                </p>

              </div>

            )}

            {/* EMAIL */}

            <div className="rm2-field">

              <label className="rm2-label" htmlFor="login-email">
                {translate("emailAddress")}
              </label>

              <div className="rm2-input-wrap">

                <Mail size={18} className="rm2-input-icon" />

                <input
                  id="login-email"
                  type="email"
                  placeholder={translate("emailPlaceholder")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rm2-input"
                  autoComplete="email"
                  required
                />

              </div>

            </div>

            {/* PASSWORD */}

            <div className="rm2-field">

              <label className="rm2-label" htmlFor="login-password">
                {translate("password")}
              </label>

              <div className="rm2-input-wrap">

                <Lock size={18} className="rm2-input-icon" />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={translate("passwordPlaceholder")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rm2-input"
                  autoComplete={
                    mode === "register"
                      ? "new-password"
                      : "current-password"
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? translate("hidePassword") : translate("showPassword")
                  }
                  aria-pressed={showPassword}
                  className="rm2-eye"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* CONFIRM PASSWORD */}

            {mode === "register" && (

              <div className="rm2-field">

                <label
                  className="rm2-label"
                  htmlFor="login-confirm-password"
                >
                  {translate("confirmPassword")}
                </label>

                <div className="rm2-input-wrap">

                  <Lock size={18} className="rm2-input-icon" />

                  <input
                    id="login-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder={translate("confirmPasswordPlaceholder")}
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    className="rm2-input"
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
showConfirmPassword ? translate("hideConfirmPassword") : translate("showConfirmPassword")
                    }
                    aria-pressed={showConfirmPassword}
                    className="rm2-eye"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

              </div>

            )}

            {/* ERROR */}

            {error && (

              <div role="alert" className="rm2-alert-error">
                {error}
              </div>

            )}

            {mode === "register" && (
              <p className="rm2-hint">
                {translate("agreePrefix")}{" "}
                <a href="/terms">{translate("termsOfService")}</a>{" "}
                {translate("agreeAnd")}{" "}
                <a href="/privacy">{translate("privacyPolicy")}</a>.
              </p>
            )}

            {mode === "login" && (
              <div className="rm2-forgot">
                <button
                  type="button"
                  onClick={() => setShowForgot((current) => !current)}
                  aria-expanded={showForgot}
                >
                  {translate("forgotPassword")}
                </button>
                {showForgot && (
                  <p className="rm2-forgot-note">
{nativeApp ? translate("forgotUnavailableApp") : translate("forgotUnavailable")}{" "}
                    {SUPPORT_EMAIL ? (
                      <>
                        {translate("forgotEmailPrefix")}{" "}
                        <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("RepairMate password help")}`}>
                          {SUPPORT_EMAIL}
                        </a>{" "}
                        {translate("forgotEmailSuffix")}
                      </>
                    ) : (
                      translate("forgotListingSuffix")
                    )}{" "}
{translate("forgotGoogleSuffix")}
                  </p>
                )}
              </div>
            )}

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="rm2-btn rm2-btn-primary rm2-btn-block"
            >

              {loading ? (

                <>
                  <LoaderCircle size={17} />
                  {translate("pleaseWait")}
                </>

              ) : (

                <>
{mode === "login" ? translate("signIn") : translate("createAccount")}
                  <ArrowRight size={18} />
                </>

              )}

            </button>

          </form>

          {/* DIVIDER */}

          {!nativeApp && (
            <div className="rm2-divider">
              <span>{translate("orContinueWith")}</span>
            </div>
          )}

          {/* GOOGLE SIGN IN (website only; web GIS is unreliable in the
              Android WebView, so the app uses email/password) */}

          <div className="rm2-google">

            {nativeApp ? (

              <p className="rm2-native-note">
{translate("nativeSignInNote")}
              </p>

            ) : missingClientId ? (

              <p className="rm2-alert-error">
                {translate("googleUnavailable")}
              </p>

            ) : loading ? (

              <LoaderCircle size={18} />

            ) : (

              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() =>
                  setError(translate("signInFailed"))
                }
                locale={language}
                theme="outline"
                size="large"
                width="300"
              />

            )}

          </div>

          {/* FOOTER */}

          <p className="rm2-login-foot">
            {translate("secureAuthFoot")}
          </p>

          <nav className="rm2-login-legal" aria-label={translate("legalNav")}>
            <a href="/privacy">{translate("privacyPolicy")}</a>
            <span aria-hidden="true">·</span>
            <a href="/terms">{translate("termsOfService")}</a>
            <span aria-hidden="true">·</span>
            <a href="/delete-account">{translate("deleteAccount")}</a>
          </nav>

        </div>

      </section>

    </main>
  );
}
