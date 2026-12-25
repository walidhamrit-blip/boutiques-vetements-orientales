"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { translations, type Dictionary, type Lang, type Theme } from "./translations";

export { languages } from "./translations";
export type { Lang, Theme };

type AppSettings = {
  lang: Lang;
  theme: Theme;
  dict: Dictionary;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const AppSettingsContext = createContext<AppSettings | null>(null);

const LANG_KEY = "olfa-lang";
const THEME_KEY = "olfa-theme";

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    if (value && (allowed as readonly string[]).includes(value)) return value as T;
  } catch {
    // Storage unavailable: keep the default.
  }
  return fallback;
}

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  // Defaults on first render (SSR-safe); stored preferences apply right after
  // hydration — the inline script in the layout has already set dir/data-theme
  // on <html> so layout and colours never flash.
  const [lang, setLangState] = useState<Lang>("fr");
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const storedLang = readStored(LANG_KEY, ["fr", "en", "ar"] as const, "fr");
    setLangState(storedLang);
    document.documentElement.lang = storedLang;
    document.documentElement.dir = storedLang === "ar" ? "rtl" : "ltr";

    const storedTheme = readStored(THEME_KEY, ["light", "dark"] as const, "light");
    setThemeState(storedTheme);
    document.documentElement.dataset.theme = storedTheme;
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  }, []);

  const value = useMemo<AppSettings>(
    () => ({ lang, theme, dict: translations[lang], setLang, setTheme, toggleTheme }),
    [lang, theme, setLang, setTheme, toggleTheme],
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useApp(): AppSettings {
  const context = useContext(AppSettingsContext);
  if (!context) throw new Error("useApp must be used within AppSettingsProvider");
  return context;
}
