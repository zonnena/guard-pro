import { useState, useEffect, useRef } from "react";

export function useElapsedTime(startTime: string | null) {
  const [elapsed, setElapsed] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (!startTime) {
      setElapsed("");
      return;
    }

    const update = () => {
      const start = new Date(startTime).getTime();
      const diff = Date.now() - start;
      const secs = Math.floor(diff / 1000);
      const mins = Math.floor(secs / 60);
      const hrs = Math.floor(mins / 60);
      setElapsed(
        `${String(hrs).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`
      );
    };

    update();
    intervalRef.current = setInterval(update, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startTime]);

  return elapsed;
}
