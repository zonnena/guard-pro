import { apiClient } from "./client";
import type { Checkpoint } from "@/types/models";

export async function getCheckpoints(propertyId?: string): Promise<Checkpoint[]> {
  const res = await apiClient.get("/api/checkpoints", {
    params: propertyId ? { propertyId } : undefined,
  });
  return res.data;
}

export async function getCheckpoint(id: string): Promise<Checkpoint> {
  const res = await apiClient.get(`/api/checkpoints/${id}`);
  return res.data;
}
