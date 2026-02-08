"use client";

import { useState, useEffect, useCallback } from "react";
import { count } from "@/lib/offline/db";
import { syncAll } from "@/lib/offline/sync";

interface SyncResult {
  scans: number;
  incidents: number;
  gpsLogs: number;
  errors: string[];
}

export function useOfflineSync() {
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<SyncResult | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  // Track online status
  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => {
      setIsOnline(true);
      // Auto-sync when coming back online
      doSync();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Count pending items
  const refreshCount = useCallback(async () => {
    try {
      const [scans, incidents, gpsLogs] = await Promise.all([
        count("scans"),
        count("incidents"),
        count("gpsLogs"),
      ]);
      setPendingCount(scans + incidents + gpsLogs);
    } catch {
      // IndexedDB not available
    }
  }, []);

  useEffect(() => {
    refreshCount();
    const interval = setInterval(refreshCount, 5000);
    return () => clearInterval(interval);
  }, [refreshCount]);

  // Listen for service worker messages
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.data?.type === "SYNC_PENDING") {
        refreshCount();
      }
      if (event.data?.type === "SYNC_COMPLETE") {
        refreshCount();
      }
    };
    navigator.serviceWorker?.addEventListener("message", handler);
    return () => navigator.serviceWorker?.removeEventListener("message", handler);
  }, [refreshCount]);

  const doSync = useCallback(async () => {
    if (syncing || !navigator.onLine) return;
    setSyncing(true);
    try {
      const result = await syncAll();
      setLastResult(result);
      await refreshCount();
      // Clear result after 5 seconds
      setTimeout(() => setLastResult(null), 5000);
    } catch {
      // Sync failed
    } finally {
      setSyncing(false);
    }
  }, [syncing, refreshCount]);

  return {
    pendingCount,
    syncing,
    lastResult,
    isOnline,
    sync: doSync,
  };
}
