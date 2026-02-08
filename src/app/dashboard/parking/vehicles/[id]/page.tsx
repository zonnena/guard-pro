"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import {
  ArrowLeft,
  Car,
  AlertTriangle,
  ShieldCheck,
  Edit3,
  Save,
  X,
  Loader2,
  Ban,
  CheckCircle,
} from "lucide-react";

interface ViolationItem {
  id: string;
  violationType: string;
  status: string;
  description: string | null;
  createdAt: string;
  reporter: { id: string; name: string; email: string } | null;
}

interface PermitItem {
  id: string;
  type: string;
  startDate: string;
  endDate: string | null;
  active: boolean;
  issuer: { id: string; name: string } | null;
}

interface VehicleDetail {
  id: string;
  licensePlate: string;
  make: string | null;
  model: string | null;
  color: string | null;
  ownerName: string | null;
  ownerUnit: string | null;
  permitNumber: string | null;
  permitExpiry: string | null;
  active: boolean;
  createdAt: string;
  property: { id: string; name: string } | null;
  violations: ViolationItem[];
  permits: PermitItem[];
}

const statusColors: Record<string, string> = {
  OPEN: "bg-red-50 text-red-700",
  WARNING: "bg-amber-50 text-amber-700",
  TOW: "bg-purple-50 text-purple-700",
  RESOLVED: "bg-green-50 text-green-700",
};

export default function VehicleDetailPage() {
  const { t } = useTranslation();
  const params = useParams();
  const id = params.id as string;

  const [vehicle, setVehicle] = useState<VehicleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editMake, setEditMake] = useState("");
  const [editModel, setEditModel] = useState("");
  const [editColor, setEditColor] = useState("");
  const [editOwner, setEditOwner] = useState("");
  const [editUnit, setEditUnit] = useState("");
  const [editPermitNumber, setEditPermitNumber] = useState("");
  const [editPermitExpiry, setEditPermitExpiry] = useState("");

  const fetchVehicle = useCallback(async () => {
    try {
      const res = await fetch(`/api/parking/vehicles/${id}`);
      if (res.ok) {
        const data = await res.json();
        setVehicle(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchVehicle();
  }, [fetchVehicle]);

  const startEditing = () => {
    if (!vehicle) return;
    setEditMake(vehicle.make || "");
    setEditModel(vehicle.model || "");
    setEditColor(vehicle.color || "");
    setEditOwner(vehicle.ownerName || "");
    setEditUnit(vehicle.ownerUnit || "");
    setEditPermitNumber(vehicle.permitNumber || "");
    setEditPermitExpiry(
      vehicle.permitExpiry
        ? new Date(vehicle.permitExpiry).toISOString().split("T")[0]
        : ""
    );
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/parking/vehicles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          make: editMake || null,
          model: editModel || null,
          color: editColor || null,
          ownerName: editOwner || null,
          ownerUnit: editUnit || null,
          permitNumber: editPermitNumber || null,
          permitExpiry: editPermitExpiry || null,
        }),
      });

      if (res.ok) {
        setEditing(false);
        fetchVehicle();
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!vehicle) return;
    try {
      await fetch(`/api/parking/vehicles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !vehicle.active }),
      });
      fetchVehicle();
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="text-center py-20">
        <Car className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500">Vehicle not found</p>
        <Link
          href="/dashboard/parking/vehicles"
          className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block"
        >
          Back to Vehicles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/parking/vehicles"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 font-mono tracking-wider">
              {vehicle.licensePlate}
            </h1>
            <p className="text-sm text-slate-500">
              {[vehicle.color, vehicle.make, vehicle.model]
                .filter(Boolean)
                .join(" ") || "Vehicle Details"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!editing ? (
            <button
              onClick={startEditing}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              Edit
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save
              </button>
            </>
          )}
          <button
            onClick={handleDeactivate}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              vehicle.active
                ? "text-red-600 border border-red-300 hover:bg-red-50"
                : "text-green-600 border border-green-300 hover:bg-green-50"
            }`}
          >
            {vehicle.active ? (
              <>
                <Ban className="w-4 h-4" />
                Deactivate
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Activate
              </>
            )}
          </button>
        </div>
      </div>

      {/* Vehicle Info Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <Car className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Vehicle Information
            </h2>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                vehicle.active
                  ? "bg-green-50 text-green-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {vehicle.active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400 mb-1">License Plate</p>
            <p className="text-sm font-bold text-slate-800 font-mono tracking-wider">
              {vehicle.licensePlate}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400 mb-1">Property</p>
            <p className="text-sm font-medium text-slate-700">
              {vehicle.property?.name || "\u2014"}
            </p>
          </div>

          {editing ? (
            <>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Make
                </label>
                <input
                  type="text"
                  value={editMake}
                  onChange={(e) => setEditMake(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Model
                </label>
                <input
                  type="text"
                  value={editModel}
                  onChange={(e) => setEditModel(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Color
                </label>
                <input
                  type="text"
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Owner Name
                </label>
                <input
                  type="text"
                  value={editOwner}
                  onChange={(e) => setEditOwner(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Unit
                </label>
                <input
                  type="text"
                  value={editUnit}
                  onChange={(e) => setEditUnit(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Permit Number
                </label>
                <input
                  type="text"
                  value={editPermitNumber}
                  onChange={(e) => setEditPermitNumber(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Permit Expiry
                </label>
                <input
                  type="date"
                  value={editPermitExpiry}
                  onChange={(e) => setEditPermitExpiry(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs text-slate-400 mb-1">Make</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.make || "\u2014"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Model</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.model || "\u2014"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Color</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.color || "\u2014"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Owner</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.ownerName || "\u2014"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Unit</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.ownerUnit || "\u2014"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Permit Number</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.permitNumber || "\u2014"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Permit Expiry</p>
                <p className="text-sm font-medium text-slate-700">
                  {vehicle.permitExpiry
                    ? new Date(vehicle.permitExpiry).toLocaleDateString()
                    : "\u2014"}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Violation History */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          <h2 className="font-semibold text-slate-800">
            Violation History ({vehicle.violations.length})
          </h2>
        </div>
        {vehicle.violations.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-400">
            No violations on record
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {vehicle.violations.map((v) => (
              <div
                key={v.id}
                className="px-6 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    {v.violationType.replace(/_/g, " ")}
                  </p>
                  {v.description && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      {v.description}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    {v.reporter?.name || "Unknown"} &middot;{" "}
                    {new Date(v.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    statusColors[v.status] || "bg-slate-100 text-slate-600"
                  }`}
                >
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Permits */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
          <ShieldCheck className="w-4 h-4 text-green-600" />
          <h2 className="font-semibold text-slate-800">
            Permits ({vehicle.permits.length})
          </h2>
        </div>
        {vehicle.permits.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-400">
            No permits issued
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {vehicle.permits.map((permit) => (
              <div
                key={permit.id}
                className="px-6 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    {permit.type}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(permit.startDate).toLocaleDateString()}
                    {permit.endDate
                      ? ` - ${new Date(permit.endDate).toLocaleDateString()}`
                      : " - No expiry"}
                  </p>
                  {permit.issuer && (
                    <p className="text-xs text-slate-400">
                      Issued by {permit.issuer.name}
                    </p>
                  )}
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    permit.active
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {permit.active ? "Active" : "Expired"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
