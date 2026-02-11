import { create } from "zustand";

interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  pendingScans: number;
  pendingIncidents: number;
  pendingGpsLogs: number;
  lastSyncAt: string | null;

  setOnline: (online: boolean) => void;
  setSyncing: (syncing: boolean) => void;
  setPendingCounts: (scans: number, incidents: number, gpsLogs: number) => void;
  setLastSync: () => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  isOnline: true,
  isSyncing: false,
  pendingScans: 0,
  pendingIncidents: 0,
  pendingGpsLogs: 0,
  lastSyncAt: null,

  setOnline: (online) => set({ isOnline: online }),
  setSyncing: (syncing) => set({ isSyncing: syncing }),
  setPendingCounts: (scans, incidents, gpsLogs) =>
    set({ pendingScans: scans, pendingIncidents: incidents, pendingGpsLogs: gpsLogs }),
  setLastSync: () => set({ lastSyncAt: new Date().toISOString() }),
}));
