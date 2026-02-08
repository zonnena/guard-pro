"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import PropertyDamageForm from "@/components/reports/PropertyDamageForm";
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Eye,
  ArrowLeft,
  AlertTriangle,
  FolderOpen,
} from "lucide-react";
import Link from "next/link";

interface Property {
  id: string;
  name: string;
}

interface DamageReport {
  id: string;
  title: string;
  property?: { name: string } | null;
  reporter?: { name: string } | null;
  status: string;
  createdAt: string;
}

const statusStyles: Record<string, string> = {
  OPEN: "bg-red-50 text-red-700",
  IN_PROGRESS: "bg-yellow-50 text-yellow-700",
  RESOLVED: "bg-green-50 text-green-700",
  CLOSED: "bg-slate-100 text-slate-600",
  PENDING: "bg-yellow-50 text-yellow-700",
};

export default function PropertyDamagePage() {
  const { t } = useTranslation();
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [createExpanded, setCreateExpanded] = useState(false);
  const [reports, setReports] = useState<DamageReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  // Fetch properties
  useEffect(() => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((data) => setProperties(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  // Fetch recent damage reports
  const fetchReports = useCallback(async () => {
    setReportsLoading(true);
    try {
      const url = selectedPropertyId
        ? `/api/reports/property-damage?propertyId=${encodeURIComponent(selectedPropertyId)}`
        : "/api/reports/property-damage";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch reports");
      const json = await res.json();
      setReports(Array.isArray(json) ? json : []);
    } catch {
      setReports([]);
    } finally {
      setReportsLoading(false);
    }
  }, [selectedPropertyId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleFormSuccess = () => {
    setCreateExpanded(false);
    fetchReports();
  };

  function formatDate(isoString: string): string {
    try {
      return new Date(isoString).toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/reports"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t("reports.propertyDamage")}
          </h1>
          <p className="text-sm text-slate-500">
            Create and manage property damage reports.
          </p>
        </div>
      </div>

      {/* Property Selector */}
      <div className="flex items-center gap-2">
        <Building2 className="w-4 h-4 text-slate-500" />
        <select
          value={selectedPropertyId}
          onChange={(e) => setSelectedPropertyId(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        >
          <option value="">{t("common.all")} Properties</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Create Report Section */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <button
          onClick={() => setCreateExpanded(!createExpanded)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-orange-50">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-start">
              <h2 className="text-base font-semibold text-slate-900">
                Create Report
              </h2>
              <p className="text-sm text-slate-500">
                Submit a new property damage report
              </p>
            </div>
          </div>
          {createExpanded ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {createExpanded && (
          <div className="px-6 pb-6 border-t border-slate-100 pt-4">
            {!selectedPropertyId ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                Please select a property above to create a damage report.
              </p>
            ) : (
              <PropertyDamageForm
                propertyId={selectedPropertyId}
                onSuccess={handleFormSuccess}
              />
            )}
          </div>
        )}
      </div>

      {/* Recent Reports Section */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Reports
          </h2>
        </div>

        {reportsLoading ? (
          <div className="px-6 py-8 text-center">
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-100 rounded" />
              ))}
            </div>
          </div>
        ) : reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="rounded-full bg-slate-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-900">
              No damage reports found
            </p>
            <p className="mt-1 text-sm text-slate-500 text-center max-w-sm">
              Create a damage report above when property damage occurs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Title
                  </th>
                  <th className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Property
                  </th>
                  <th className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Reporter
                  </th>
                  <th className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("common.status")}
                  </th>
                  <th className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Date
                  </th>
                  <th className="px-6 py-3.5 text-end text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("common.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reports.map((report) => (
                  <tr
                    key={report.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 flex-shrink-0">
                          <AlertTriangle className="h-4 w-4 text-orange-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-900">
                          {report.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {report.property?.name ?? "\u2014"}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {report.reporter?.name ?? "Unknown"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          statusStyles[report.status?.toUpperCase()] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {report.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {formatDate(report.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-end">
                      <Link
                        href={`/dashboard/reports/property-damage/${report.id}`}
                        className="inline-flex items-center gap-1 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                        title={t("common.view")}
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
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
