"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import ShiftBanner from "@/components/ShiftBanner";
import {
  Home,
  Scan,
  AlertTriangle,
  Shield,
  Loader2,
  MapPinOff,
} from "lucide-react";
import type { TranslationKey } from "@/lib/i18n/types";

interface ShiftData {
  id: string;
  startedAt: string;
  property: { id: string; name: string; address: string };
}

const bottomNav: {
  href: string;
  labelKey: TranslationKey;
  icon: typeof Home;
}[] = [
  { href: "/officer", labelKey: "nav.dashboard", icon: Home },
  { href: "/officer/patrol", labelKey: "officer.patrol", icon: Scan },
  { href: "/officer/report", labelKey: "officer.report", icon: AlertTriangle },
];

export default function OfficerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;
  const [activeShift, setActiveShift] = useState<ShiftData | null>(null);
  const [gpsTrackingFailed, setGpsTrackingFailed] = useState(false);

  const fetchShift = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/shifts?userId=${userId}`);
      const data = await res.json();
      setActiveShift(data);
    } catch {
      // ignore
    }
  }, [userId]);

  useEffect(() => {
    fetchShift();
  }, [fetchShift]);

  // GPS tracking during active shift
  useEffect(() => {
    if (!activeShift || !userId) return;
    setGpsTrackingFailed(false);
    const interval = setInterval(() => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsTrackingFailed(false);
          fetch("/api/gps-log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId,
              shiftId: activeShift.id,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            }),
          }).catch(() => {});
        },
        () => {
          setGpsTrackingFailed(true);
        },
        { enableHighAccuracy: true }
      );
    }, 60000); // every 60 seconds
    return () => clearInterval(interval);
  }, [activeShift, userId]);

  const handleEndShift = async () => {
    if (!activeShift) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await fetch(`/api/shifts/${activeShift.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            status: "COMPLETED",
          }),
        });
        setActiveShift(null);
        setGpsTrackingFailed(false);
      },
      async () => {
        await fetch(`/api/shifts/${activeShift.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "COMPLETED" }),
        });
        setActiveShift(null);
        setGpsTrackingFailed(false);
      }
    );
  };

  const isActive = (href: string) => {
    if (href === "/officer") return pathname === "/officer";
    return pathname.startsWith(href);
  };

  // Show full-screen spinner while session is loading
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Top header */}
      <header className="bg-slate-900 text-white px-4 py-3 flex items-center gap-3">
        <Shield className="w-6 h-6 text-blue-400" />
        <span className="font-bold text-lg">{t("common.appName")}</span>
      </header>

      {/* Shift banner */}
      {activeShift && (
        <ShiftBanner
          shiftId={activeShift.id}
          propertyName={activeShift.property.name}
          startedAt={activeShift.startedAt}
          onEndShift={handleEndShift}
        />
      )}

      {/* GPS tracking warning */}
      {activeShift && gpsTrackingFailed && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2 text-amber-700 text-sm">
          <MapPinOff className="w-4 h-4 flex-shrink-0" />
          {t("officer.gpsTrackingLost")}
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20">{children}</main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-50">
        <div className="flex items-center justify-around py-2">
          {bottomNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "text-blue-600"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[60px]">{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
