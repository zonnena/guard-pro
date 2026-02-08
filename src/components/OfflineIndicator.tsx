"use client";

import { useState, useEffect } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { useTranslation } from "@/components/DirectionProvider";

interface OfflineIndicatorProps {
  pendingCount?: number;
  onSync?: () => void;
  syncing?: boolean;
}

export default function OfflineIndicator({ pendingCount = 0, onSync, syncing = false }: OfflineIndicatorProps) {
  const { t } = useTranslation();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (isOnline && pendingCount === 0) return null;

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
      isOnline ? "bg-yellow-50 text-yellow-700" : "bg-red-50 text-red-700"
    }`}>
      {!isOnline && (
        <>
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t("offline.indicator")}</span>
        </>
      )}
      {pendingCount > 0 && (
        <>
          <span className="bg-yellow-200 text-yellow-800 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
            {pendingCount}
          </span>
          <span>{t("offline.pendingSync")}</span>
          {isOnline && onSync && (
            <button
              onClick={onSync}
              disabled={syncing}
              className="ms-1 p-1 rounded hover:bg-yellow-100 disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${syncing ? "animate-spin" : ""}`} />
            </button>
          )}
        </>
      )}
    </div>
  );
}
