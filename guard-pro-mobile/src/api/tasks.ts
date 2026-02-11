import { apiClient } from "./client";
import type { Task } from "@/types/models";
import type { UpdateTaskRequest } from "@/types/api";

export async function getTasks(assignedTo?: string): Promise<Task[]> {
  const res = await apiClient.get("/api/tasks", {
    params: assignedTo ? { assignedTo } : undefined,
  });
  return res.data;
}

export async function updateTask(taskId: string, data: UpdateTaskRequest): Promise<Task> {
  const res = await apiClient.put(`/api/tasks/${taskId}`, data);
  return res.data;
}

export async function completeTask(taskId: string): Promise<Task> {
  return updateTask(taskId, {
    status: "COMPLETED",
    completedAt: new Date().toISOString(),
  });
}
