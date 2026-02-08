"use client";

import { useTranslation } from "@/components/DirectionProvider";
import type { CheckpointTimelineData } from "@/lib/reports/pdf-utils";
import { Clock, AlertCircle, ScanLine } from "lucide-react";

interface CheckpointTimelineProps {
  data: CheckpointTimelineData | null;
  loading: boolean;
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <SkeletonBlock className="h-16" />
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonBlock key={i} className="h-20" />
        ))}
      </div>
      <SkeletonBlock className="h-32" />
    </div>
  );
}

function getHourFromISO(isoString: string): number {
  try {
    const d = new Date(isoString);
    return d.getHours() + d.getMinutes() / 60;
  } catch {
    return 0;
  }
}

function formatTimeShort(isoString: string): string {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

function formatGapDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function CheckpointTimeline({
  data,
  loading,
}: CheckpointTimelineProps) {
  const { t } = useTranslation();

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <ScanLine className="w-12 h-12 mb-4 text-slate-300" />
        <p className="text-lg font-medium">{t("officer.selectProperty")}</p>
        <p className="text-sm mt-1">
          Select a property and date to view the checkpoint timeline.
        </p>
      </div>
    );
  }

  const completionPct =
    data.totalExpected > 0
      ? Math.round((data.totalActual / data.totalExpected) * 100)
      : 0;

  const completionColor =
    completionPct >= 90
      ? "bg-green-500"
      : completionPct >= 70
        ? "bg-yellow-500"
        : "bg-red-500";

  const completionTextColor =
    completionPct >= 90
      ? "text-green-700"
      : completionPct >= 70
        ? "text-yellow-700"
        : "text-red-700";

  // Hours markers for the timeline
  const hourMarkers = [0, 4, 8, 12, 16, 20, 24];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {data.propertyName}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {t("reports.checkpointTimeline")} &mdash; {data.date}
        </p>
      </div>

      {/* Summary Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">
                Expected
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {data.totalExpected}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">
                Actual
              </p>
              <p className="text-2xl font-bold text-slate-900">
                {data.totalActual}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">
                Completion
              </p>
              <p className={`text-2xl font-bold ${completionTextColor}`}>
                {completionPct}%
              </p>
            </div>
          </div>
          <div className="flex-1 min-w-[200px] max-w-md">
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${completionColor} rounded-full transition-all`}
                style={{ width: `${Math.min(completionPct, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Checkpoint Timelines */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700">
            Checkpoint Activity
          </h3>
        </div>

        {data.checkpoints.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-500 text-center">
            No checkpoints found for this property.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {/* Hour labels row */}
            <div className="flex items-center px-4 py-2 bg-slate-50">
              <div className="w-44 flex-shrink-0" />
              <div className="flex-1 relative">
                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                  {hourMarkers.map((h) => (
                    <span key={h}>{h.toString().padStart(2, "0")}:00</span>
                  ))}
                </div>
              </div>
              <div className="w-24 flex-shrink-0" />
            </div>

            {data.checkpoints.map((cp, idx) => {
              const cpPct =
                cp.expected > 0
                  ? Math.round((cp.actual / cp.expected) * 100)
                  : 0;
              const barColor =
                cpPct >= 90
                  ? "bg-green-500"
                  : cpPct >= 70
                    ? "bg-yellow-500"
                    : "bg-red-500";

              return (
                <div
                  key={idx}
                  className="flex items-center px-4 py-3 hover:bg-slate-50 transition-colors"
                >
                  {/* Checkpoint name */}
                  <div className="w-44 flex-shrink-0 pe-3">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {cp.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {cp.actual}/{cp.expected} scans
                    </p>
                  </div>

                  {/* 24-hour timeline */}
                  <div className="flex-1 relative h-8">
                    {/* Background track */}
                    <div className="absolute inset-0 bg-slate-100 rounded-full" />

                    {/* Hour gridlines */}
                    {hourMarkers.slice(1, -1).map((h) => (
                      <div
                        key={h}
                        className="absolute top-0 bottom-0 w-px bg-slate-200"
                        style={{ insetInlineStart: `${(h / 24) * 100}%` }}
                      />
                    ))}

                    {/* Scan dots */}
                    {cp.scans.map((scan, scanIdx) => {
                      const hour = getHourFromISO(scan.time);
                      const pct = (hour / 24) * 100;
                      return (
                        <div
                          key={scanIdx}
                          className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                            scan.isVerified ? "bg-green-500" : "bg-orange-400"
                          }`}
                          style={{ insetInlineStart: `${pct}%` }}
                          title={`${scan.officerName} - ${formatTimeShort(scan.time)}${scan.isVerified ? " (Verified)" : ""}`}
                        />
                      );
                    })}
                  </div>

                  {/* Completion indicator */}
                  <div className="w-24 flex-shrink-0 ps-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded-full`}
                          style={{
                            width: `${Math.min(cpPct, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-600 w-8 text-end">
                        {cpPct}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Gaps Section */}
      {data.gaps.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-red-50">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <h3 className="text-sm font-semibold text-red-800">
                Coverage Gaps (&gt; 30 minutes)
              </h3>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {data.gaps.map((gap, idx) => {
              const isLong = gap.gapMinutes >= 60;
              return (
                <div
                  key={idx}
                  className={`flex flex-wrap items-center gap-4 px-4 py-3 ${
                    isLong ? "bg-red-50/50" : "bg-orange-50/50"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-[200px]">
                    <Clock
                      className={`w-4 h-4 ${isLong ? "text-red-500" : "text-orange-500"}`}
                    />
                    <span className="text-sm font-medium text-slate-900">
                      {gap.checkpointName}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <span>Last: {formatTimeShort(gap.lastScan)}</span>
                    <span className="text-slate-300">&rarr;</span>
                    <span>Next: {formatTimeShort(gap.nextScan)}</span>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isLong
                        ? "bg-red-100 text-red-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {formatGapDuration(gap.gapMinutes)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
