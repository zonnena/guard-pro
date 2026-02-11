import { apiClient } from "./client";
import type { Property } from "@/types/models";

export async function getProperties(): Promise<Property[]> {
  const res = await apiClient.get("/api/properties");
  return res.data;
}

export async function getProperty(id: string): Promise<Property> {
  const res = await apiClient.get(`/api/properties/${id}`);
  return res.data;
}
