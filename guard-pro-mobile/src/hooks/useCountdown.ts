import { useState, useEffect, useRef } from "react";

export function useCountdown(targetDate: string | null) {
  const [timeLeft, setTimeLeft] = useState("");
  const [isOverdue, setIsOverdue] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft("");
      setIsOverdue(false);
      return;
    }

    const update = () => {
      const now = Date.now();
      const target = new Date(targetDate).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setIsOverdue(true);
        const overdue = Math.abs(diff);
        const mins = Math.floor(overdue / 60000);
        const hrs = Math.floor(mins / 60);
        if (hrs > 0) {
          setTimeLeft(`${hrs}h ${mins % 60}m overdue`);
        } else {
          setTimeLeft(`${mins}m overdue`);
        }
      } else {
        setIsOverdue(false);
        const mins = Math.floor(diff / 60000);
        const hrs = Math.floor(mins / 60);
        if (hrs > 0) {
          setTimeLeft(`${hrs}h ${mins % 60}m`);
        } else {
          setTimeLeft(`${mins}m`);
        }
      }
    };

    update();
    intervalRef.current = setInterval(update, 30000); // update every 30s

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [targetDate]);

  return { timeLeft, isOverdue };
}
