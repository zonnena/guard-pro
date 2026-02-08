"use client";

import { useTranslation } from "@/components/DirectionProvider";

interface SyncStatusProps {
  syncing: boolean;
  lastResult?: {
    scans: number;
    incidents: number;
    gpsLogs: number;
    errors: string[];
  } | null;
}

export default function SyncStatus({ syncing, lastResult }: SyncStatusProps) {
  const { t } = useTranslation();

  if (!syncing && !lastResult) return null;

  if (syncing) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs">
        <div className="w-full bg-blue-200 rounded-full h-1.5 overflow-hidden">
          <div className="bg-blue-600 h-1.5 rounded-full animate-pulse w-2/3" />
        </div>
        <span className="whitespace-nowrap">{t("offline.syncing")}</span>
      </div>
    );
  }

  if (lastResult) {
    const total = lastResult.scans + lastResult.incidents + lastResult.gpsLogs;
    const hasErrors = lastResult.errors.length > 0;

    return (
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
        hasErrors ? "bg-orange-50 text-orange-700" : "bg-green-50 text-green-700"
      }`}>
        <span>
          {t("offline.syncComplete")}: {total} items synced
          {hasErrors && ` (${lastResult.errors.length} errors)`}
        </span>
      </div>
    );
  }

  return null;
}
