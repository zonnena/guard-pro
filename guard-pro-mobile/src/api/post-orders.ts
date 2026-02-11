import { apiClient } from "./client";
import type { PostOrder } from "@/types/models";

export async function getPostOrders(propertyId?: string): Promise<PostOrder[]> {
  const res = await apiClient.get("/api/post-orders", {
    params: propertyId ? { propertyId } : undefined,
  });
  return res.data;
}
