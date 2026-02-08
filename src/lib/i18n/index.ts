import { en } from "./en";
import { he } from "./he";
import type { Locale, TranslationKey, TranslationKeys } from "./types";
import { cookies } from "next/headers";

const dictionaries: Record<Locale, TranslationKeys> = { en, he };

export type { Locale, TranslationKey };

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "he" ? "rtl" : "ltr";
}

export async function getLocaleFromCookies(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const locale = cookieStore.get("locale")?.value;
    if (locale === "he" || locale === "en") return locale;
  } catch {
    // not in server context
  }
  return "en";
}

export function t(key: TranslationKey, locale: Locale = "en"): string {
  return dictionaries[locale]?.[key] ?? dictionaries.en[key] ?? key;
}

export function createTranslator(locale: Locale) {
  return (key: TranslationKey) => t(key, locale);
}
