"use client";

import { useState, useEffect, FormEvent } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import { Loader2 } from "lucide-react";

const PERMIT_TYPES = [
  { value: "RESIDENT", label: "Resident" },
  { value: "VISITOR", label: "Visitor" },
  { value: "TEMPORARY", label: "Temporary" },
] as const;

interface ParkingPermitFormProps {
  propertyId: string;
  issuedBy: string;
  vehicleId?: string;
  onSuccess?: () => void;
}

interface Vehicle {
  id: string;
  licensePlate: string;
  make: string;
  model: string;
  ownerName: string;
}

export default function ParkingPermitForm({
  propertyId,
  issuedBy,
  vehicleId,
  onSuccess,
}: ParkingPermitFormProps) {
  const { t } = useTranslation();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(!vehicleId);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    vehicleId: vehicleId ?? "",
    type: "RESIDENT",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: "",
  });

  useEffect(() => {
    if (vehicleId) return;
    const fetchVehicles = async () => {
      try {
        const res = await fetch(`/api/parking/vehicles?propertyId=${propertyId}`);
        if (!res.ok) throw new Error("Failed to load vehicles");
        const data = await res.json();
        setVehicles(data);
      } catch {
        setError("Failed to load vehicles");
      } finally {
        setLoadingVehicles(false);
      }
    };
    fetchVehicles();
  }, [propertyId, vehicleId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/parking/permits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          issuedBy,
          vehicleId: form.vehicleId,
          type: form.type,
          startDate: form.startDate,
          endDate: form.endDate,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to issue permit");
      }

      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          {t("parking.issuePermit")}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Issue a new parking permit for a registered vehicle.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Vehicle selector (only if vehicleId not provided) */}
          {!vehicleId && (
            <div>
              <label htmlFor="vehicleId" className="block text-sm font-medium text-gray-700 mb-1">
                Vehicle <span className="text-red-500">*</span>
              </label>
              {loadingVehicles ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading vehicles...
                </div>
              ) : (
                <select
                  id="vehicleId"
                  name="vehicleId"
                  required
                  value={form.vehicleId}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select a vehicle...</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.licensePlate} -- {v.make} {v.model}
                      {v.ownerName ? ` (${v.ownerName})` : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Permit Type */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              Permit Type <span className="text-red-500">*</span>
            </label>
            <select
              id="type"
              name="type"
              required
              value={form.type}
              onChange={handleChange}
              className={inputClass}
            >
              {PERMIT_TYPES.map((pt) => (
                <option key={pt.value} value={pt.value}>
                  {pt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date & End Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                required
                value={form.startDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                End Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                required
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate}
                className={inputClass}
              />
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Issuing..." : "Issue Permit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
