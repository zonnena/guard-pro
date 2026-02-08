"use client";

import { SessionProvider } from "next-auth/react";
import { DirectionProvider } from "@/components/DirectionProvider";
import type { Locale } from "@/lib/i18n/types";

export default function Providers({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  return (
    <SessionProvider>
      <DirectionProvider initialLocale={initialLocale}>
        {children}
      </DirectionProvider>
    </SessionProvider>
  );
}
