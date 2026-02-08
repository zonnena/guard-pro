import { addItem, getAll, clearStore } from "./db";

export interface QueuedAction {
  clientId: string;
  url: string;
  method: string;
  body: string;
  timestamp: number;
}

export async function enqueueAction(action: Omit<QueuedAction, "clientId" | "timestamp">): Promise<string> {
  const clientId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await addItem("queue", {
    clientId,
    ...action,
    timestamp: Date.now(),
  });
  return clientId;
}

export async function getPendingActions(): Promise<QueuedAction[]> {
  return getAll<QueuedAction>("queue");
}

export async function clearQueue(): Promise<void> {
  return clearStore("queue");
}
