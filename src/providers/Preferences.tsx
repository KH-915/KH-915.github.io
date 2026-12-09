import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import en, { type Dict } from "../i18n/en";
import vi from "../i18n/vi";

type Theme = "light" | "dark";
type Lang = "en" | "vi";

type Prefs = {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  t: Dict;
};

const PrefsContext = createContext<Prefs | null>(null);

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — preference lasts for this visit only */
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  // index.html sets these attributes before paint from localStorage / system preference.
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const [lang, setLang] = useState<Lang>(() => (document.documentElement.lang === "vi" ? "vi" : "en"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    save("lang", lang);
  }, [lang]);

  const value: Prefs = {
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    lang,
    toggleLang: () => setLang((l) => (l === "en" ? "vi" : "en")),
    t: lang === "vi" ? vi : en,
  };

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PreferencesProvider");
  return ctx;
}
