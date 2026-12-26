import { useCallback, useEffect, useState } from "react";
import {
  getSavedLanguage,
  setSavedLanguage,
  t,
  LANGUAGE_EVENT,
} from "./translations";

// Single source of truth for UI language: localStorage + a window event so
// every mounted component (login, legal pages, app shell, settings) switches
// immediately without a reload, and direct visits to /privacy etc. respect
// the saved choice.
export function useLanguage() {
  const [language, setLanguage] = useState(getSavedLanguage);

  useEffect(() => {
    const sync = () => setLanguage(getSavedLanguage());
    window.addEventListener(LANGUAGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LANGUAGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang =
      language === "hi" ? "hi" : language === "kn" ? "kn" : "en";
  }, [language]);

  const changeLanguage = useCallback((next) => {
    setSavedLanguage(next);
    setLanguage(getSavedLanguage());
  }, []);

  const translate = useCallback(
    (key, vars) => t(language, key, vars),
    [language]
  );

  return { language, changeLanguage, t: translate };
}
