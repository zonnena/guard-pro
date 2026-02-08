"use client";

import { useState, useRef, useEffect } from "react";
import { useEventStream } from "@/hooks/useEventStream";
import { useTranslation } from "@/components/DirectionProvider";
import { useSoundAlert } from "@/hooks/useSoundAlert";
import IssueFeed from "@/components/monitor/IssueFeed";
import OfficerTracker from "@/components/monitor/OfficerTracker";
import IssueCloseDialog from "@/components/monitor/IssueCloseDialog";
import SoundToggle from "@/components/monitor/SoundToggle";
import dynamic from "next/dynamic";
import { Activity, Wifi, WifiOff } from "lucide-react";

const GpsMap = dynamic(() => import("@/components/monitor/GpsMap"), {
  ssr: false,
});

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

interface OfficerShift {
  userId: string;
  user: { id: string; name: string };
  property: { name: string };
}

export default function MonitorPage() {
  const { data, connected } = useEventStream();
  const { t } = useTranslation();
  const { enabled: soundEnabled, toggle: toggleSound, playAlert } = useSoundAlert();
  const [closingIncident, setClosingIncident] = useState<Incident | null>(null);
  const prevIncidentIdsRef = useRef<Set<string>>(new Set());

  const incidents = (data?.incidents as Incident[]) || [];
  const officers = (data?.activeShifts as OfficerShift[]) || [];

  // Play sound alert when new URGENT/CRITICAL incidents appear
  useEffect(() => {
    if (incidents.length === 0) return;

    const currentIds = new Set(incidents.map((i) => i.id));
    const prevIds = prevIncidentIdsRef.current;

    // Check for new incidents that are urgent or critical
    for (const inc of incidents) {
      if (
        !prevIds.has(inc.id) &&
        prevIds.size > 0 &&
        (inc.severity === "CRITICAL" || inc.severity === "HIGH" || inc.urgency === "URGENT")
      ) {
        playAlert();
        break;
      }
    }

    prevIncidentIdsRef.current = currentIds;
  }, [incidents, playAlert]);

  const handleCloseIssue = async (notes: string) => {
    if (!closingIncident) return;
    await fetch(`/api/incidents/${closingIncident.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "CLOSED",
        closingNotes: notes,
        closedAt: new Date().toISOString(),
      }),
    });
    setClosingIncident(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-800">
            {t("monitor.title")}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />
          {connected ? (
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              <Wifi className="w-3.5 h-3.5" />
              Live
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-xs font-medium">
              <WifiOff className="w-3.5 h-3.5" />
              Disconnected
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Issue Feed - 2 columns */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-500 uppercase mb-3">
              {t("monitor.liveFeed")} ({incidents.length})
            </h2>
            <IssueFeed
              incidents={incidents}
              onClose={(id) => {
                const inc = incidents.find((i) => i.id === id);
                if (inc) setClosingIncident(inc);
              }}
            />
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Officer Tracker */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-500 uppercase mb-3">
              {t("monitor.officerTracker")} ({officers.length})
            </h2>
            <OfficerTracker
              officers={officers.map((o) => ({
                userId: o.user?.id || o.userId,
                userName: o.user?.name || "Unknown",
                propertyName: o.property?.name || "Unknown",
              }))}
            />
          </div>

          {/* GPS Map */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-500 uppercase mb-3">
              {t("monitor.gpsMap")}
            </h2>
            <GpsMap />
          </div>
        </div>
      </div>

      {/* Close Dialog */}
      {closingIncident && (
        <IssueCloseDialog
          incidentId={closingIncident.id}
          incidentTitle={closingIncident.title}
          onClose={() => setClosingIncident(null)}
          onConfirm={handleCloseIssue}
        />
      )}
    </div>
  );
}
