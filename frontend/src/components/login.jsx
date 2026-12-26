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

import { t } from "../i18n/translations";
import { API_BASE, SUPPORT_EMAIL, isNativeApp, saveSession } from "../api";

export default function Login({ language, onLogin }) {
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

  const translate = (key) => t(language, key);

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
        setError("Passwords do not match.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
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
        throw new Error(data.error || "Authentication failed.");
      }

      saveSession(data.token, data.user);

      onLogin(data.user);

    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Unable to connect to the server. Please try again."
          : err.message
      );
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
        throw new Error(data.error || translate("signInFailed"));
      }

      saveSession(data.token, data.user);

      onLogin(data.user);

    } catch (err) {
      setError(
        err instanceof TypeError
          ? translate("signInFailed")
          : err.message
      );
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
                Smart device repair assistant
              </span>
            </span>

          </div>

        </div>

        <div className="rm2-showcase-body">

          <span className="rm2-chip rm2-showcase-eyebrow">
            <Sparkles size={14} />
            AI-POWERED DEVICE CARE
          </span>

          <h1 className="rm2-showcase-title">
            <span>Diagnose it.</span>
            <span>Fix it.</span>
            <span>Track it.</span>
          </h1>

          <p className="rm2-showcase-text">
            {translate("tagline")} — upload a photo or video of the
            problem and get a guided repair plan, the right spare part,
            and a health record for every machine you own.
          </p>

          <ul className="rm2-feature-list">

            <li className="rm2-feature">
              <span className="rm2-feature-icon">
                <Sparkles size={18} />
              </span>
              <span>
                <strong>AI diagnosis from photo/video</strong>
                <span>
                  Point your camera at the fault and know what is wrong
                  in seconds.
                </span>
              </span>
            </li>

            <li className="rm2-feature">
              <span className="rm2-feature-icon">
                <Activity size={18} />
              </span>
              <span>
                <strong>Machine health tracking</strong>
                <span>
                  Checkpoints and service history for every device, in
                  one place.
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
                  Full interface and AI responses in your language.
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
            <span className="rm2-float-title">Diagnosis ready</span>
            <span className="rm2-float-sub">Battery health · 87%</span>
          </span>
        </div>

        <div className="rm2-float-card b" aria-hidden="true">
          <span className="rm2-float-icon">
            <Activity size={18} />
          </span>
          <span>
            <span className="rm2-float-title">Machine health</span>
            <span className="rm2-float-sub">
              Day 14 checkpoint saved
            </span>
          </span>
        </div>

        <div className="rm2-float-card c" aria-hidden="true">
          <span className="rm2-float-icon">
            <Wrench size={18} />
          </span>
          <span>
            <span className="rm2-float-title">
              Spare part identified
            </span>
            <span className="rm2-float-sub">Charging port module</span>
          </span>
        </div>

        <p className="rm2-showcase-foot">
          Guided repairs · Spare-part clarity · Service history that
          stays with your device
        </p>

      </section>

      {/* LOGIN PANEL */}

      <section className="rm2-login-panel">

        <div className="rm2-login-form-wrap rm2-stagger">

          {/* MOBILE BRAND HEADER (shown by CSS on small screens) */}

          <div className="rm2-brand">

            <span className="rm2-brand-mark">
              <Wrench size={18} />
            </span>

            <span>
              <span className="rm2-brand-name">RepairMate</span>
              <span className="rm2-brand-sub">
                Smart device repair assistant
              </span>
            </span>

          </div>

          {/* HEADING */}

          <div className="rm2-login-head">

            <h2 className="rm2-login-title">
              {mode === "login"
                ? "Welcome back"
                : "Create your account"}
            </h2>

            <p className="rm2-login-sub">
              {mode === "login"
                ? "Sign in to keep diagnosing, fixing and tracking your devices."
                : "Set up your account in under a minute and run your first diagnosis."}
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
              Sign In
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
              Create Account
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
                  Username
                </label>

                <div className="rm2-input-wrap">

                  <User size={18} className="rm2-input-icon" />

                  <input
                    id="login-username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="rm2-input"
                    minLength={3}
                    maxLength={30}
                    pattern="[a-zA-Z0-9_]+"
                    title="Use 3-30 letters, numbers, or underscores."
                    autoComplete="username"
                    required
                  />

                </div>

                <p className="rm2-hint">
                  3–30 letters, numbers, or underscores.
                </p>

              </div>

            )}

            {/* EMAIL */}

            <div className="rm2-field">

              <label className="rm2-label" htmlFor="login-email">
                Email Address
              </label>

              <div className="rm2-input-wrap">

                <Mail size={18} className="rm2-input-icon" />

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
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
                Password
              </label>

              <div className="rm2-input-wrap">

                <Lock size={18} className="rm2-input-icon" />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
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
                    showPassword ? "Hide password" : "Show password"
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
                  Confirm Password
                </label>

                <div className="rm2-input-wrap">

                  <Lock size={18} className="rm2-input-icon" />

                  <input
                    id="login-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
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
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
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
                By creating an account you agree to our{" "}
                <a href="/terms">Terms of Service</a> and{" "}
                <a href="/privacy">Privacy Policy</a>.
              </p>
            )}

            {mode === "login" && (
              <div className="rm2-forgot">
                <button
                  type="button"
                  onClick={() => setShowForgot((current) => !current)}
                  aria-expanded={showForgot}
                >
                  Forgot password?
                </button>
                {showForgot && (
                  <p className="rm2-forgot-note">
                    {nativeApp
                      ? "Password reset by email is not available in the app yet. "
                      : "Password reset by email is not available yet. "}
                    {SUPPORT_EMAIL ? (
                      <>
                        Email{" "}
                        <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("RepairMate password help")}`}>
                          {SUPPORT_EMAIL}
                        </a>{" "}
                        from your account email and we will help you regain access.
                      </>
                    ) : (
                      "Contact support using the email on our Google Play store listing from your account email and we will help you regain access."
                    )}{" "}
                    If you signed up with Google on the website, use Continue
                    with Google there.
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
                  Please wait...
                </>

              ) : (

                <>
                  {mode === "login"
                    ? "Sign In"
                    : "Create Account"}
                  <ArrowRight size={18} />
                </>

              )}

            </button>

          </form>

          {/* DIVIDER */}

          {!nativeApp && (
            <div className="rm2-divider">
              <span>OR CONTINUE WITH</span>
            </div>
          )}

          {/* GOOGLE SIGN IN (website only; web GIS is unreliable in the
              Android WebView, so the app uses email/password) */}

          <div className="rm2-google">

            {nativeApp ? (

              <p className="rm2-native-note">
                In the Android app, sign in with your email and password.
                Google Sign-In is available on the RepairMate website.
              </p>

            ) : missingClientId ? (

              <p className="rm2-alert-error">
                Google Sign-In is currently unavailable.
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
            Secure authentication powered by RepairMate.
          </p>

          <nav className="rm2-login-legal" aria-label="Legal">
            <a href="/privacy">Privacy Policy</a>
            <span aria-hidden="true">·</span>
            <a href="/terms">Terms of Service</a>
            <span aria-hidden="true">·</span>
            <a href="/delete-account">Delete account</a>
          </nav>

        </div>

      </section>

    </main>
  );
}
