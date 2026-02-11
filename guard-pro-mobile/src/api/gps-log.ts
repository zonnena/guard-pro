import { apiClient } from "./client";
import type { GpsLog } from "@/types/models";
import type { CreateGpsLogRequest } from "@/types/api";

export async function logGpsPosition(data: CreateGpsLogRequest): Promise<GpsLog> {
  const res = await apiClient.post("/api/gps-log", [data]);
  const result = res.data;
  return Array.isArray(result) ? result[0] : result;
}

export async function batchSyncGpsLogs(logs: CreateGpsLogRequest[]): Promise<GpsLog[]> {
  const res = await apiClient.post("/api/gps-log", logs);
  return Array.isArray(res.data) ? res.data : [res.data];
}
