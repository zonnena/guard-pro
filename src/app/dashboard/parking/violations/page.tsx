"use client";

import { useState, useEffect } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import {
  AlertTriangle,
  Loader2,
  FolderOpen,
  Filter,
} from "lucide-react";

interface PropertyItem {
  id: string;
  name: string;
}

interface ViolationItem {
  id: string;
  licensePlate: string;
  violationType: string;
  status: string;
  description: string | null;
  photoUrl: string | null;
  createdAt: string;
  property: { id: string; name: string } | null;
  vehicle: {
    id: string;
    licensePlate: string;
    make: string | null;
    model: string | null;
    color: string | null;
    ownerName: string | null;
    ownerUnit: string | null;
  } | null;
  reporter: { id: string; name: string; email: string } | null;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  OPEN: { label: "Open", className: "bg-red-50 text-red-700" },
  WARNING: { label: "Warning", className: "bg-amber-50 text-amber-700" },
  TOW: { label: "Tow", className: "bg-purple-50 text-purple-700" },
  RESOLVED: { label: "Resolved", className: "bg-green-50 text-green-700" },
};

export default function DashboardViolationsPage() {
  const { t } = useTranslation();
  const [violations, setViolations] = useState<ViolationItem[]>([]);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [propertyFilter, setPropertyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((data) => setProperties(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (propertyFilter) params.set("propertyId", propertyFilter);
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/parking/violations?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        let items = Array.isArray(data) ? data : [];

        // Client-side date filtering
        if (dateFrom) {
          const from = new Date(dateFrom);
          items = items.filter(
            (v: ViolationItem) => new Date(v.createdAt) >= from
          );
        }
        if (dateTo) {
          const to = new Date(dateTo);
          to.setHours(23, 59, 59, 999);
          items = items.filter(
            (v: ViolationItem) => new Date(v.createdAt) <= to
          );
        }

        setViolations(items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [propertyFilter, statusFilter, dateFrom, dateTo]);

  const handleStatusChange = async (
    violationId: string,
    newStatus: string
  ) => {
    try {
      const res = await fetch(`/api/parking/violations/${violationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setViolations((prev) =>
          prev.map((v) =>
            v.id === violationId ? { ...v, status: newStatus } : v
          )
        );
      }
    } catch {
      // ignore
    }
  };

  function formatDate(date: string): string {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(date));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {t("parking.violations")}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review and manage parking violations across all properties
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <Filter className="w-4 h-4" />
          Filters:
        </div>
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Properties</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="WARNING">Warning</option>
          <option value="TOW">Tow</option>
          <option value="RESOLVED">Resolved</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="From"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="To"
        />
      </div>

      {/* Violations Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : violations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-slate-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-sm font-medium text-slate-900">
              No violations found
            </h3>
            <p className="mt-1 text-sm text-slate-500 text-center max-w-sm">
              Violations reported by officers will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    License Plate
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Type
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Property
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Reporter
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-end text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {violations.map((violation) => {
                  const status =
                    statusConfig[violation.status] || statusConfig.OPEN;
                  return (
                    <tr
                      key={violation.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                          </div>
                          <span className="text-sm font-mono font-bold text-slate-800 tracking-wider">
                            {violation.licensePlate}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {violation.violationType.replace(/_/g, " ")}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {violation.property?.name || "\u2014"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {violation.reporter?.name || "Unknown"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                        {formatDate(violation.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          {violation.status === "OPEN" && (
                            <>
                              <button
                                onClick={() =>
                                  handleStatusChange(
                                    violation.id,
                                    "WARNING"
                                  )
                                }
                                className="px-2 py-1 text-xs font-medium text-amber-700 bg-amber-50 rounded-md hover:bg-amber-100 transition-colors"
                              >
                                Warn
                              </button>
                              <button
                                onClick={() =>
                                  handleStatusChange(violation.id, "TOW")
                                }
                                className="px-2 py-1 text-xs font-medium text-purple-700 bg-purple-50 rounded-md hover:bg-purple-100 transition-colors"
                              >
                                Tow
                              </button>
                            </>
                          )}
                          {violation.status !== "RESOLVED" && (
                            <button
                              onClick={() =>
                                handleStatusChange(
                                  violation.id,
                                  "RESOLVED"
                                )
                              }
                              className="px-2 py-1 text-xs font-medium text-green-700 bg-green-50 rounded-md hover:bg-green-100 transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
