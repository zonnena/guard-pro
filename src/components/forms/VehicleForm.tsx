"use client";

import { useState, useEffect, FormEvent } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import { Loader2 } from "lucide-react";

interface VehicleFormProps {
  propertyId?: string;
  vehicle?: {
    id: string;
    propertyId: string;
    licensePlate: string;
    make: string;
    model: string;
    color: string;
    ownerName: string;
    ownerUnit: string;
    permitNumber: string;
    permitExpiry: string;
  };
  onSuccess?: () => void;
}

export default function VehicleForm({ propertyId, vehicle, onSuccess }: VehicleFormProps) {
  const { t } = useTranslation();
  const isEdit = !!vehicle;

  const [properties, setProperties] = useState<{ id: string; name: string }[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(!propertyId);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    propertyId: vehicle?.propertyId ?? propertyId ?? "",
    licensePlate: vehicle?.licensePlate ?? "",
    make: vehicle?.make ?? "",
    model: vehicle?.model ?? "",
    color: vehicle?.color ?? "",
    ownerName: vehicle?.ownerName ?? "",
    ownerUnit: vehicle?.ownerUnit ?? "",
    permitNumber: vehicle?.permitNumber ?? "",
    permitExpiry: vehicle?.permitExpiry ? vehicle.permitExpiry.slice(0, 10) : "",
  });

  useEffect(() => {
    if (propertyId) return;
    const fetchProperties = async () => {
      try {
        const res = await fetch("/api/properties");
        if (!res.ok) throw new Error("Failed to load properties");
        const data = await res.json();
        setProperties(data);
      } catch {
        setError("Failed to load properties");
      } finally {
        setLoadingProperties(false);
      }
    };
    fetchProperties();
  }, [propertyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const url = isEdit
        ? `/api/parking/vehicles/${vehicle.id}`
        : "/api/parking/vehicles";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          permitExpiry: form.permitExpiry || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save vehicle");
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
          {isEdit ? t("parking.editVehicle") : t("parking.addVehicle")}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Update the vehicle registration details."
            : "Register a new vehicle for the property."}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Property selector (only if propertyId not provided) */}
          {!propertyId && (
            <div>
              <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                Property <span className="text-red-500">*</span>
              </label>
              {loadingProperties ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading properties...
                </div>
              ) : (
                <select
                  id="propertyId"
                  name="propertyId"
                  required
                  value={form.propertyId}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select a property...</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* License Plate */}
          <div>
            <label htmlFor="licensePlate" className="block text-sm font-medium text-gray-700 mb-1">
              License Plate <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="licensePlate"
              name="licensePlate"
              required
              value={form.licensePlate}
              onChange={handleChange}
              placeholder="e.g. ABC-1234"
              className={inputClass}
            />
          </div>

          {/* Make & Model */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="make" className="block text-sm font-medium text-gray-700 mb-1">
                Make
              </label>
              <input
                type="text"
                id="make"
                name="make"
                value={form.make}
                onChange={handleChange}
                placeholder="e.g. Toyota"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-1">
                Model
              </label>
              <input
                type="text"
                id="model"
                name="model"
                value={form.model}
                onChange={handleChange}
                placeholder="e.g. Camry"
                className={inputClass}
              />
            </div>
          </div>

          {/* Color */}
          <div>
            <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-1">
              Color
            </label>
            <input
              type="text"
              id="color"
              name="color"
              value={form.color}
              onChange={handleChange}
              placeholder="e.g. Silver"
              className={inputClass}
            />
          </div>

          {/* Owner Name & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ownerName" className="block text-sm font-medium text-gray-700 mb-1">
                Owner Name
              </label>
              <input
                type="text"
                id="ownerName"
                name="ownerName"
                value={form.ownerName}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ownerUnit" className="block text-sm font-medium text-gray-700 mb-1">
                Owner Unit
              </label>
              <input
                type="text"
                id="ownerUnit"
                name="ownerUnit"
                value={form.ownerUnit}
                onChange={handleChange}
                placeholder="e.g. Apt 201"
                className={inputClass}
              />
            </div>
          </div>

          {/* Permit Number & Expiry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="permitNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Permit Number
              </label>
              <input
                type="text"
                id="permitNumber"
                name="permitNumber"
                value={form.permitNumber}
                onChange={handleChange}
                placeholder="e.g. P-00123"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="permitExpiry" className="block text-sm font-medium text-gray-700 mb-1">
                Permit Expiry
              </label>
              <input
                type="date"
                id="permitExpiry"
                name="permitExpiry"
                value={form.permitExpiry}
                onChange={handleChange}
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
              {submitting
                ? "Saving..."
                : isEdit
                  ? "Update Vehicle"
                  : "Register Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
