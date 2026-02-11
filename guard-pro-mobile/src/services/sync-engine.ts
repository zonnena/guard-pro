import { useSyncStore } from "@/stores/sync-store";
import * as offlineDb from "./offline-db";
import * as scanApi from "@/api/scan";
import * as incidentsApi from "@/api/incidents";
import * as gpsLogApi from "@/api/gps-log";
import { uploadFile } from "@/api/upload";
import type { CreateScanRequest, CreateIncidentRequest, CreateGpsLogRequest } from "@/types/api";

export async function syncAll(): Promise<void> {
  const { setSyncing, setLastSync, setPendingCounts } = useSyncStore.getState();
  setSyncing(true);

  try {
    await syncGpsLogs();
    await syncScans();
    await syncIncidents();
    setLastSync();
  } finally {
    const scans = await offlineDb.getPendingScanCount();
    const incidents = await offlineDb.getPendingIncidentCount();
    const gps = await offlineDb.getPendingGpsLogCount();
    setPendingCounts(scans, incidents, gps);
    setSyncing(false);
  }
}

async function syncScans(): Promise<void> {
  const pending = await offlineDb.getPendingScans();
  if (pending.length === 0) return;

  try {
    const scans = pending.map((p) => p.data as CreateScanRequest);
    await scanApi.batchSyncScans(scans);
    // Remove all synced
    for (const p of pending) {
      await offlineDb.removePendingScan(p.id);
    }
  } catch {
    // Will retry next sync cycle
  }
}

async function syncIncidents(): Promise<void> {
  const pending = await offlineDb.getPendingIncidents();
  if (pending.length === 0) return;

  for (const p of pending) {
    try {
      const data = p.data as CreateIncidentRequest;

      // Upload photo if pending
      if (p.photoUri && !data.photoUrl) {
        data.photoUrl = await uploadFile(p.photoUri, "image/jpeg");
      }
      // Upload audio if pending
      if (p.audioUri && !data.audioUrl) {
        data.audioUrl = await uploadFile(p.audioUri, "audio/mp4");
      }

      await incidentsApi.createIncident(data);
      await offlineDb.removePendingIncident(p.id);
    } catch {
      // Will retry next sync cycle — continue with next incident
    }
  }
}

async function syncGpsLogs(): Promise<void> {
  const pending = await offlineDb.getPendingGpsLogs();
  if (pending.length === 0) return;

  try {
    const logs = pending.map((p) => p.data as CreateGpsLogRequest);
    await gpsLogApi.batchSyncGpsLogs(logs);
    for (const p of pending) {
      await offlineDb.removePendingGpsLog(p.id);
    }
  } catch {
    // Will retry next sync cycle
  }
}

export async function updatePendingCounts(): Promise<void> {
  const scans = await offlineDb.getPendingScanCount();
  const incidents = await offlineDb.getPendingIncidentCount();
  const gps = await offlineDb.getPendingGpsLogCount();
  useSyncStore.getState().setPendingCounts(scans, incidents, gps);
}
