"use client";

import { useEffect, useRef, useCallback, useState } from "react";

interface EventStreamData {
  incidents: unknown[];
  activeShifts: unknown[];
  recentScans?: unknown[];
}

export function useEventStream() {
  const [data, setData] = useState<EventStreamData | null>(null);
  const [connected, setConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (eventSourceRef.current) return;

    const es = new EventSource("/api/events");
    eventSourceRef.current = es;

    es.addEventListener("init", (e) => {
      setData(JSON.parse(e.data));
      setConnected(true);
    });

    es.addEventListener("update", (e) => {
      setData(JSON.parse(e.data));
    });

    es.onerror = () => {
      setConnected(false);
      es.close();
      eventSourceRef.current = null;
      // Reconnect after 3s
      setTimeout(connect, 3000);
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      eventSourceRef.current?.close();
      eventSourceRef.current = null;
    };
  }, [connect]);

  return { data, connected };
}
