import { apiClient } from "./client";
import type { Incident } from "@/types/models";
import type { CreateIncidentRequest } from "@/types/api";

export async function createIncident(data: CreateIncidentRequest): Promise<Incident> {
  const res = await apiClient.post("/api/incidents", data);
  return res.data;
}

export async function batchSyncIncidents(incidents: CreateIncidentRequest[]): Promise<Incident[]> {
  const res = await apiClient.post("/api/incidents", incidents);
  return Array.isArray(res.data) ? res.data : [res.data];
}

export async function getIncidents(): Promise<Incident[]> {
  const res = await apiClient.get("/api/incidents");
  return res.data;
}
