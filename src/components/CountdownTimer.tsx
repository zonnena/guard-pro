"use client";

import { useState, useEffect } from "react";
import { Clock, AlertCircle } from "lucide-react";

interface CountdownTimerProps {
  dueAt: string;
}

export default function CountdownTimer({ dueAt }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState("");
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    const target = new Date(dueAt).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setIsOverdue(true);
        const absDiff = Math.abs(diff);
        const h = Math.floor(absDiff / 3600000);
        const m = Math.floor((absDiff % 3600000) / 60000);
        setRemaining(`${h}h ${m}m overdue`);
      } else {
        setIsOverdue(false);
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        setRemaining(`${h}h ${m}m`);
      }
    };
    tick();
    const interval = setInterval(tick, 60000);
    return () => clearInterval(interval);
  }, [dueAt]);

  return (
    <div
      className={`flex items-center gap-1.5 text-xs font-medium ${
        isOverdue ? "text-red-600" : "text-slate-500"
      }`}
    >
      {isOverdue ? (
        <AlertCircle className="w-3.5 h-3.5" />
      ) : (
        <Clock className="w-3.5 h-3.5" />
      )}
      {remaining}
    </div>
  );
}
