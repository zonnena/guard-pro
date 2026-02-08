"use client";

import { useEffect, useRef } from "react";

export function useGpsTracking(
  userId: string | undefined,
  shiftId: string | undefined,
  intervalMs: number = 60000
) {
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (!userId || !shiftId) return;

    const sendPosition = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetch("/api/gps-log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId,
              shiftId,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            }),
          }).catch(() => {});
        },
        () => {},
        { enableHighAccuracy: true }
      );
    };

    sendPosition();
    intervalRef.current = setInterval(sendPosition, intervalMs);

    return () => {
      clearInterval(intervalRef.current);
    };
  }, [userId, shiftId, intervalMs]);
}
