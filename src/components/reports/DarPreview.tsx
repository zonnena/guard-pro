"use client";

import { useTranslation } from "@/components/DirectionProvider";
import type { DarData } from "@/lib/reports/pdf-utils";
import {
  CheckCircle,
  XCircle,
  Users,
  ScanLine,
  AlertTriangle,
} from "lucide-react";

interface DarPreviewProps {
  data: DarData | null;
  loading: boolean;
}

const severityStyles: Record<string, string> = {
  LOW: "bg-green-50 text-green-700",
  MEDIUM: "bg-yellow-50 text-yellow-700",
  HIGH: "bg-orange-50 text-orange-700",
  CRITICAL: "bg-red-50 text-red-700",
};

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700",
  COMPLETED: "bg-blue-50 text-blue-700",
  ABANDONED: "bg-red-50 text-red-700",
  OPEN: "bg-red-50 text-red-700",
  IN_PROGRESS: "bg-yellow-50 text-yellow-700",
  RESOLVED: "bg-green-50 text-green-700",
  CLOSED: "bg-slate-100 text-slate-600",
};

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-8 w-64" />
        <SkeletonBlock className="h-4 w-48" />
        <SkeletonBlock className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-24" />
        ))}
      </div>
      <SkeletonBlock className="h-48" />
      <SkeletonBlock className="h-48" />
    </div>
  );
}

function formatTime(isoString: string): string {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

function formatDateTime(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

export default function DarPreview({ data, loading }: DarPreviewProps) {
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
          Select a property and date to view the Daily Activity Report.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          {data.propertyName}
        </h2>
        <p className="text-sm text-slate-500 mt-1">{data.propertyAddress}</p>
        <p className="text-sm text-slate-500">
          {t("reports.dar")} &mdash; {data.date}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {data.totalShifts}
            </p>
            <p className="text-xs text-slate-500">Total Shifts</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50">
            <ScanLine className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {data.totalScans}
            </p>
            <p className="text-xs text-slate-500">Total Scans</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-orange-50">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {data.totalIncidents}
            </p>
            <p className="text-xs text-slate-500">Total Incidents</p>
          </div>
        </div>
      </div>

      {/* Shifts Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700">Shifts</h3>
        </div>
        {data.shifts.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-500 text-center">
            No shifts recorded for this date.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Officer
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Start
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    End
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("common.status")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.shifts.map((shift, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {shift.officerName}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatTime(shift.startedAt)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {shift.endedAt ? formatTime(shift.endedAt) : "\u2014"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          statusStyles[shift.status.toUpperCase()] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {shift.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scans Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700">Scans</h3>
        </div>
        {data.scans.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-500 text-center">
            No scans recorded for this date.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Checkpoint
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Officer
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Time
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Verified
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.scans.map((scan, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {scan.checkpointName}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {scan.officerName}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatTime(scan.scannedAt)}
                    </td>
                    <td className="px-4 py-3">
                      {scan.isVerified ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incidents Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-sm font-semibold text-slate-700">Incidents</h3>
        </div>
        {data.incidents.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-500 text-center">
            No incidents reported for this date.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Title
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("incidents.severity")}
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("incidents.category")}
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("common.status")}
                  </th>
                  <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Reported At
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.incidents.map((incident, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">
                      {incident.title}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          severityStyles[incident.severity.toUpperCase()] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {incident.category}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          statusStyles[incident.status.toUpperCase()] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {incident.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {formatDateTime(incident.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
