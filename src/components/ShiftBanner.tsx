"use client";

import { useState, useEffect } from "react";
import { Clock, MapPin } from "lucide-react";

interface ShiftBannerProps {
  shiftId: string;
  propertyName: string;
  startedAt: string;
  onEndShift: () => void;
}

export default function ShiftBanner({
  propertyName,
  startedAt,
  onEndShift,
}: ShiftBannerProps) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    const start = new Date(startedAt).getTime();
    const tick = () => {
      const diff = Date.now() - start;
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(
        `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
          .toString()
          .padStart(2, "0")}`
      );
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return (
    <div className="bg-green-600 text-white px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4" />
          <span className="text-sm font-medium truncate max-w-[150px]">
            {propertyName}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-mono">{elapsed}</span>
        </div>
      </div>
      <button
        onClick={onEndShift}
        className="px-3 py-1 bg-white/20 rounded-md text-sm font-medium hover:bg-white/30 transition-colors"
      >
        End Shift
      </button>
    </div>
  );
}
