"use client";

import { format } from "date-fns";
import { AlertCircle, Clock, MapPin, User } from "lucide-react";

const urgencyColors: Record<string, string> = {
  ROUTINE: "border-s-green-500 bg-green-50",
  ELEVATED: "border-s-orange-500 bg-orange-50",
  URGENT: "border-s-red-500 bg-red-50",
};

const severityBadge: Record<string, string> = {
  LOW: "bg-slate-200 text-slate-700",
  MEDIUM: "bg-blue-200 text-blue-700",
  HIGH: "bg-orange-200 text-orange-700",
  CRITICAL: "bg-red-200 text-red-700",
};

interface IssueCardProps {
  incident: {
    id: string;
    title: string;
    description: string;
    severity: string;
    urgency: string;
    category: string;
    status: string;
    createdAt: string;
    property?: { name: string } | null;
    reporter?: { name: string } | null;
  };
  onClose: (id: string) => void;
}

export default function IssueCard({ incident, onClose }: IssueCardProps) {
  return (
    <div
      className={`border-s-4 rounded-lg p-4 ${
        urgencyColors[incident.urgency] || urgencyColors.ROUTINE
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-4 h-4 text-slate-500" />
            <h3 className="font-semibold text-slate-800 text-sm">
              {incident.title}
            </h3>
          </div>
          <p className="text-xs text-slate-600 mb-2 line-clamp-2">
            {incident.description}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`px-2 py-0.5 rounded-full font-medium ${
                severityBadge[incident.severity] || ""
              }`}
            >
              {incident.severity}
            </span>
            <span className="text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {incident.property?.name || "Unknown"}
            </span>
            <span className="text-slate-400 flex items-center gap-1">
              <User className="w-3 h-3" />
              {incident.reporter?.name || "Unknown"}
            </span>
            <span className="text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {format(new Date(incident.createdAt), "HH:mm")}
            </span>
          </div>
        </div>
        {incident.status !== "CLOSED" && incident.status !== "RESOLVED" && (
          <button
            onClick={() => onClose(incident.id)}
            className="ms-3 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}
