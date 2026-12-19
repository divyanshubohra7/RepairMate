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
} from "lucide-react";

import { t } from "../i18n/translations";
import { API_BASE, saveSession } from "../api";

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

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-11 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100";

  return (
    <main className="rm-login flex min-h-screen items-center justify-center bg-slate-50 p-4">

      <section className="rm-login-card w-full max-w-md rounded-3xl border border-gray-200 bg-white p-7 shadow-xl sm:p-9">

        {/* LOGO */}

        <div className="mb-6 flex justify-center">

          <div className="rm-logo flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">

            <Wrench size={30} />

          </div>

        </div>

        {/* HEADING */}

        <div className="mb-7 text-center">

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">

            RepairMate

          </h1>

          <p className="mt-2 text-sm text-gray-500">

            {translate("tagline")}

          </p>

        </div>

        {/* MODE SWITCH */}

        <div className="rm-tabs mb-7 grid grid-cols-2 rounded-xl bg-gray-100 p-1">
          <span aria-hidden="true" className="rm-tab-pill" style={{ transform: mode === "register" ? "translateX(100%)" : "translateX(0)" }} />

          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${
              mode === "login"
                ? "text-blue-600"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >

            Sign In

          </button>

          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${
              mode === "register"
                ? "text-blue-600"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >

            Create Account

          </button>

        </div>

        {/* FORM */}

        <form key={mode} onSubmit={handleSubmit} className="rm-login-form space-y-4">

          {/* USERNAME */}

          {mode === "register" && (

            <div className="rm-field">

              <label className="mb-2 block text-sm font-medium text-gray-700">

                Username

              </label>

              <div className="relative">

                <User
                  size={18}
                  className="rm-input-icon absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputClass}
                  minLength={3}
                  maxLength={30}
                  pattern="[a-zA-Z0-9_]+"
                  title="Use 3-30 letters, numbers, or underscores."
                  autoComplete="username"
                  required
                />

              </div>
              <p className="rm-hint">3–30 letters, numbers, or underscores.</p>

            </div>

          )}

          {/* EMAIL */}

          <div className="rm-field">

            <label className="mb-2 block text-sm font-medium text-gray-700">

              Email Address

            </label>

            <div className="relative">

              <Mail
                size={18}
                className="rm-input-icon absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                autoComplete="email"
                required
              />

            </div>

          </div>

          {/* PASSWORD */}

          <div className="rm-field">

            <label className="mb-2 block text-sm font-medium text-gray-700">

              Password

            </label>

            <div className="relative">

              <Lock
                size={18}
                className="rm-input-icon absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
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
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="rm-eye absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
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

            <div className="rm-field">

              <label className="mb-2 block text-sm font-medium text-gray-700">

                Confirm Password

              </label>

              <div className="relative">

                <Lock
                  size={18}
                  className="rm-input-icon absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  aria-pressed={showConfirmPassword}
                  className="rm-eye absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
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

            <div
              role="alert"
              className="rm-alert-error rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >

              {error}

            </div>

          )}

          {/* SUBMIT BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="rm-primary flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {loading ? (

              <>
                <LoaderCircle size={19} className="animate-spin" />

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

        <div className="my-6 flex items-center gap-3">

          <div className="h-px flex-1 bg-gray-200" />

          <span className="text-xs text-gray-400">

            OR CONTINUE WITH

          </span>

          <div className="h-px flex-1 bg-gray-200" />

        </div>

        {/* GOOGLE SIGN IN */}

        {missingClientId ? (

          <p className="rounded-lg bg-red-50 p-3 text-center text-xs text-red-600">

            Google Sign-In is currently unavailable.

          </p>

        ) : (

          <div className="rm-google-shell">

            {loading ? (

              <LoaderCircle
                size={24}
                className="animate-spin text-blue-600"
              />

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

        )}

        {/* FOOTER */}

        <p className="mt-7 text-center text-xs text-gray-400">

          Secure authentication powered by RepairMate.

        </p>

      </section>

    </main>
  );
}