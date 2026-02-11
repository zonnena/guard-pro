import { apiClient } from "./client";
import type { ScanLog } from "@/types/models";
import type { CreateScanRequest } from "@/types/api";

export async function recordScan(data: CreateScanRequest): Promise<ScanLog> {
  const res = await apiClient.post("/api/scan", data);
  return res.data;
}

export async function batchSyncScans(scans: CreateScanRequest[]): Promise<ScanLog[]> {
  const res = await apiClient.post("/api/scan", scans);
  return Array.isArray(res.data) ? res.data : [res.data];
}

export async function getRecentScans(): Promise<ScanLog[]> {
  const res = await apiClient.get("/api/scan");
  return res.data;
}
