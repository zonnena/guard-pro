"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import {
  ShieldCheck,
  Plus,
  X,
  Loader2,
  FolderOpen,
} from "lucide-react";

interface PropertyItem {
  id: string;
  name: string;
}

interface VehicleItem {
  id: string;
  licensePlate: string;
  make: string | null;
  model: string | null;
  ownerName: string | null;
}

interface PermitItem {
  id: string;
  type: string;
  startDate: string;
  endDate: string | null;
  active: boolean;
  property: { id: string; name: string } | null;
  vehicle: {
    id: string;
    licensePlate: string;
    make: string | null;
    model: string | null;
    ownerName: string | null;
    ownerUnit: string | null;
  } | null;
  issuer: { id: string; name: string } | null;
}

const PERMIT_TYPES = [
  { value: "RESIDENT", label: "Resident" },
  { value: "VISITOR", label: "Visitor" },
  { value: "TEMPORARY", label: "Temporary" },
];

export default function DashboardPermitsPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;

  const [permits, setPermits] = useState<PermitItem[]>([]);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [formPropertyId, setFormPropertyId] = useState("");
  const [formVehicleId, setFormVehicleId] = useState("");
  const [formType, setFormType] = useState("RESIDENT");
  const [formStartDate, setFormStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [formEndDate, setFormEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/properties").then((r) => r.json()),
      fetch("/api/parking/permits").then((r) => r.json()),
    ])
      .then(([propsData, permitsData]) => {
        setProperties(Array.isArray(propsData) ? propsData : []);
        setPermits(Array.isArray(permitsData) ? permitsData : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Fetch vehicles when property is selected in form
  useEffect(() => {
    if (!formPropertyId) {
      setVehicles([]);
      return;
    }
    fetch(`/api/parking/vehicles?propertyId=${formPropertyId}`)
      .then((r) => r.json())
      .then((data) => setVehicles(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [formPropertyId]);

  const handleIssuePermit = async () => {
    if (!formPropertyId || !formVehicleId || !formStartDate || !userId) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/parking/permits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: formPropertyId,
          vehicleId: formVehicleId,
          type: formType,
          startDate: formStartDate,
          endDate: formEndDate || null,
          issuedBy: userId,
        }),
      });

      if (res.ok) {
        const newPermit = await res.json();
        setPermits((prev) => [newPermit, ...prev]);
        setShowForm(false);
        setFormPropertyId("");
        setFormVehicleId("");
        setFormType("RESIDENT");
        setFormStartDate(new Date().toISOString().split("T")[0]);
        setFormEndDate("");
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  function formatDate(date: string): string {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(date));
  }

  function getPermitStatus(permit: PermitItem): {
    label: string;
    className: string;
  } {
    if (!permit.active) {
      return { label: "Inactive", className: "bg-slate-100 text-slate-600" };
    }
    if (permit.endDate && new Date(permit.endDate) < new Date()) {
      return { label: "Expired", className: "bg-red-50 text-red-700" };
    }
    return { label: "Active", className: "bg-green-50 text-green-700" };
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("parking.permits")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Issue and manage parking permits for registered vehicles
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          {showForm ? (
            <X className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {showForm ? "Cancel" : "Issue Permit"}
        </button>
      </div>

      {/* Issue Permit Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Issue New Permit
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Property *
              </label>
              <select
                value={formPropertyId}
                onChange={(e) => {
                  setFormPropertyId(e.target.value);
                  setFormVehicleId("");
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select property...</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Vehicle *
              </label>
              <select
                value={formVehicleId}
                onChange={(e) => setFormVehicleId(e.target.value)}
                disabled={!formPropertyId}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
              >
                <option value="">
                  {formPropertyId
                    ? "Select vehicle..."
                    : "Select property first"}
                </option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.licensePlate}
                    {v.ownerName ? ` - ${v.ownerName}` : ""}
                    {v.make ? ` (${v.make} ${v.model || ""})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Permit Type *
              </label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {PERMIT_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={formEndDate}
                onChange={(e) => setFormEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <button
            onClick={handleIssuePermit}
            disabled={
              submitting ||
              !formPropertyId ||
              !formVehicleId ||
              !formStartDate
            }
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Issue Permit
          </button>
        </div>
      )}

      {/* Permits Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : permits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-slate-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-sm font-medium text-slate-900">
              No permits issued
            </h3>
            <p className="mt-1 text-sm text-slate-500 text-center max-w-sm">
              Issue parking permits to registered vehicles.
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
                    Vehicle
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
                    Property
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Start Date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    End Date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Issued By
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {permits.map((permit) => {
                  const status = getPermitStatus(permit);
                  return (
                    <tr
                      key={permit.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50">
                            <ShieldCheck className="h-4 w-4 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-mono font-bold text-slate-800 tracking-wider">
                              {permit.vehicle?.licensePlate || "\u2014"}
                            </p>
                            {permit.vehicle?.ownerName && (
                              <p className="text-xs text-slate-500">
                                {permit.vehicle.ownerName}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {permit.type}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {permit.property?.name || "\u2014"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {formatDate(permit.startDate)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {permit.endDate
                          ? formatDate(permit.endDate)
                          : "No expiry"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                        {permit.issuer?.name || "\u2014"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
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
