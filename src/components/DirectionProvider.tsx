"use client";

import { createContext, useContext, useState, useCallback } from "react";
import type { Locale } from "@/lib/i18n/types";
import { en } from "@/lib/i18n/en";
import { he } from "@/lib/i18n/he";
import type { TranslationKey, TranslationKeys } from "@/lib/i18n/types";

const dictionaries: Record<Locale, TranslationKeys> = { en, he };

interface DirectionContextType {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

const DirectionContext = createContext<DirectionContextType>({
  locale: "en",
  dir: "ltr",
  setLocale: () => {},
  t: (key) => key,
});

export function useDirection() {
  return useContext(DirectionContext);
}

export function useTranslation() {
  const { t, locale, dir } = useContext(DirectionContext);
  return { t, locale, dir };
}

export function DirectionProvider({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const dir = locale === "he" ? "rtl" : "ltr";

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    document.documentElement.lang = newLocale;
    document.documentElement.dir = newLocale === "he" ? "rtl" : "ltr";
    document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return dictionaries[locale]?.[key] ?? dictionaries.en[key] ?? key;
    },
    [locale]
  );

  return (
    <DirectionContext.Provider value={{ locale, dir, setLocale, t }}>
      {children}
    </DirectionContext.Provider>
  );
}
