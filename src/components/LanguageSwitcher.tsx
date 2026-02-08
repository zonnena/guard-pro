"use client";

import { useDirection } from "@/components/DirectionProvider";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useDirection();

  const toggle = () => {
    setLocale(locale === "en" ? "he" : "en");
  };

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
      title={locale === "en" ? "Switch to Hebrew" : "Switch to English"}
    >
      <Globe className="w-4 h-4" />
      <span>{locale === "en" ? "HE" : "EN"}</span>
    </button>
  );
}
