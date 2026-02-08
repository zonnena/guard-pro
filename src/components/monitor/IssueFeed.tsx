"use client";

import IssueCard from "./IssueCard";

interface Incident {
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
}

interface IssueFeedProps {
  incidents: Incident[];
  onClose: (id: string) => void;
}

export default function IssueFeed({ incidents, onClose }: IssueFeedProps) {
  if (incidents.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        No active issues
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {incidents.map((incident) => (
        <IssueCard key={incident.id} incident={incident} onClose={onClose} />
      ))}
    </div>
  );
}
