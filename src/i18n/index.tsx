import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/types/content";

const STORAGE_KEY = "dsh-locale";

function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") return saved;
    return navigator.language.toLowerCase().startsWith("en") ? "en" : "zh";
  } catch {
    return "zh";
  }
}

interface I18nValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
}

const I18nContext = createContext<I18nValue>({ locale: "zh", setLocale: () => {} });

export function I18nProvider({ locale, children }: { locale: Locale | undefined; children: ReactNode }) {
  const [state, setState] = useState<Locale>(locale ?? detectLocale());

  useEffect(() => {
    if (locale === "zh" || locale === "en") setState(locale);
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, state);
    } catch {}
    document.documentElement.lang = state === "zh" ? "zh-CN" : "en";
  }, [state]);

  const value = useMemo<I18nValue>(
    () => ({
      locale: state,
      setLocale: useCallback((l: Locale) => setState(l), []),
    }),
    [state],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLocale() {
  return useContext(I18nContext);
}
