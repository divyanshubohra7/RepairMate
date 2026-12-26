import { Capacitor } from "@capacitor/core";
import { getSavedLanguage, t } from "./i18n/translations";

// Production builds must never fall back to a developer machine. The
// .env.production file pins this too; this is the belt-and-braces default
// so a misconfigured Android/web build still talks to the live backend.
export const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://repair-mate-mbov.vercel.app"
    : "http://localhost:5000");

export const SUPPORT_EMAIL = (import.meta.env.VITE_SUPPORT_EMAIL || "").trim();

export function isNativeApp() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

const TOKEN_KEY = "repairmate-token";
const USER_KEY = "repairmate-user";

// Fired when the server rejects our token, so the app can show the login page.
export const AUTH_EXPIRED_EVENT = "repairmate-auth-expired";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Drop-in replacement for fetch() that adds the login token.
export async function authFetch(url, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (err) {
    const offline =
      typeof navigator !== "undefined" && navigator.onLine === false;
    throw new Error(
      offline
        ? t(getSavedLanguage(), "errOffline")
        : t(getSavedLanguage(), "errConnect"),
      { cause: err }
    );
  }

  if (response.status === 401) {
    clearSession();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }

  return response;
}
