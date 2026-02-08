"use client";

import { User, MapPin, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Officer {
  userId: string;
  userName: string;
  propertyName: string;
}

interface OfficerTrackerProps {
  officers: Officer[];
}

export default function OfficerTracker({ officers }: OfficerTrackerProps) {
  if (officers.length === 0) {
    return (
      <div className="text-center py-6 text-slate-400 text-sm">
        No active officers
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {officers.map((officer) => (
        <div
          key={officer.userId}
          className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200"
        >
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
            <User className="w-4 h-4 text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">
              {officer.userName}
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {officer.propertyName}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-green-600 font-medium">Active</span>
          </div>
        </div>
      ))}
    </div>
  );
}
