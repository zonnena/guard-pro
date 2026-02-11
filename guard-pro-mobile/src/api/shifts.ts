import { apiClient } from "./client";
import type { Shift } from "@/types/models";
import type { StartShiftRequest, EndShiftRequest } from "@/types/api";

export async function getActiveShift(userId: string): Promise<Shift | null> {
  const res = await apiClient.get(`/api/shifts`, {
    params: { userId },
  });
  // API returns the first active shift or null
  return res.data || null;
}

export async function startShift(data: StartShiftRequest): Promise<Shift> {
  const res = await apiClient.post("/api/shifts", data);
  return res.data;
}

export async function endShift(shiftId: string, data?: EndShiftRequest): Promise<Shift> {
  const res = await apiClient.put(`/api/shifts/${shiftId}`, {
    status: "COMPLETED",
    ...data,
  });
  return res.data;
}

export async function getShifts(params?: {
  propertyId?: string;
  status?: string;
  limit?: number;
}): Promise<Shift[]> {
  const res = await apiClient.get("/api/shifts", { params });
  return Array.isArray(res.data) ? res.data : [res.data].filter(Boolean);
}
