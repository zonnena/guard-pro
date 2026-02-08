type Listener = (data: unknown) => void;

class EventBus {
  private listeners: Map<string, Set<Listener>> = new Map();

  on(event: string, listener: Listener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  off(event: string, listener: Listener) {
    this.listeners.get(event)?.delete(listener);
  }

  emit(event: string, data?: unknown) {
    this.listeners.get(event)?.forEach((listener) => listener(data));
  }
}

const globalForEvents = globalThis as unknown as { eventBus: EventBus };
export const eventBus = globalForEvents.eventBus || new EventBus();
if (process.env.NODE_ENV !== "production") globalForEvents.eventBus = eventBus;
