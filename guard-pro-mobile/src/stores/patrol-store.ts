import { create } from "zustand";
import type { Checkpoint, ScanLog } from "@/types/models";
import * as checkpointsApi from "@/api/checkpoints";
import * as scanApi from "@/api/scan";

interface PatrolState {
  checkpoints: Checkpoint[];
  scannedIds: Set<string>;
  recentScans: ScanLog[];
  isLoading: boolean;

  fetchCheckpoints: (propertyId: string) => Promise<void>;
  fetchRecentScans: () => Promise<void>;
  recordScan: (scan: ScanLog) => void;
  resetPatrol: () => void;
}

export const usePatrolStore = create<PatrolState>((set, get) => ({
  checkpoints: [],
  scannedIds: new Set(),
  recentScans: [],
  isLoading: false,

  fetchCheckpoints: async (propertyId) => {
    set({ isLoading: true });
    try {
      const checkpoints = await checkpointsApi.getCheckpoints(propertyId);
      set({ checkpoints: checkpoints.filter((c) => c.active), isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchRecentScans: async () => {
    try {
      const scans = await scanApi.getRecentScans();
      const scannedIds = new Set(scans.map((s) => s.checkpointId));
      set({ recentScans: scans, scannedIds });
    } catch {
      // ignore
    }
  },

  recordScan: (scan) => {
    const { scannedIds, recentScans } = get();
    const newScanned = new Set(scannedIds);
    newScanned.add(scan.checkpointId);
    set({
      scannedIds: newScanned,
      recentScans: [scan, ...recentScans].slice(0, 50),
    });
  },

  resetPatrol: () => set({ scannedIds: new Set(), recentScans: [] }),
}));
