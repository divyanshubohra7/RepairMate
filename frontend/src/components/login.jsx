import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Wrench, LoaderCircle } from "lucide-react";
import { t } from "../i18n/translations";
import { API_BASE, saveSession } from "../api";

export default function Login({ language, onLogin }) {
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const translate = (key) => t(language, key);
  const missingClientId = !import.meta.env.VITE_GOOGLE_CLIENT_ID;

  async function handleSuccess(credentialResponse) {
    setError("");
    setSigningIn(true);

    try {
      const response = await fetch(`${API_BASE}/api/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || translate("signInFailed"));
      }

      saveSession(data.token, data.user);
      onLogin(data.user);
    } catch (err) {
      // A TypeError means the request never reached the server.
      setError(
        err instanceof TypeError ? translate("signInFailed") : err.message
      );
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
      <section className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Wrench size={26} />
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          {translate("appName")}
        </h1>

        <p className="mt-2 text-sm text-gray-500">{translate("tagline")}</p>

        <p className="mb-5 mt-8 text-sm font-medium text-gray-700">
          {translate("signInPrompt")}
        </p>

        {missingClientId ? (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            VITE_GOOGLE_CLIENT_ID is not set. Add it to your .env file (or the
            Vercel environment variables) and rebuild.
          </p>
        ) : signingIn ? (
          <div className="flex justify-center py-2 text-blue-600">
            <LoaderCircle size={28} className="animate-spin" />
          </div>
        ) : (
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => setError(translate("signInFailed"))}
              locale={language}
              theme="outline"
              size="large"
            />
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </section>
    </main>
  );
}