"use client";

import { useState, useEffect, useRef, FormEvent, useCallback } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import { Loader2, Camera, X, MapPin } from "lucide-react";

const VIOLATION_TYPES = [
  { value: "NO_PERMIT", label: "No Permit" },
  { value: "EXPIRED_PERMIT", label: "Expired Permit" },
  { value: "FIRE_LANE", label: "Fire Lane" },
  { value: "HANDICAP", label: "Handicap Zone" },
  { value: "RESERVED", label: "Reserved Spot" },
  { value: "DOUBLE_PARKED", label: "Double Parked" },
  { value: "OTHER", label: "Other" },
] as const;

interface ParkingViolationFormProps {
  propertyId: string;
  reportedBy: string;
  onSuccess?: () => void;
}

export default function ParkingViolationForm({
  propertyId,
  reportedBy,
  onSuccess,
}: ParkingViolationFormProps) {
  const { t } = useTranslation();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    licensePlate: "",
    violationType: "NO_PERMIT",
    description: "",
  });

  // Auto-capture GPS coordinates on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsStatus("error");
      return;
    }
    setGpsStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGpsStatus("success");
      },
      () => {
        setGpsStatus("error");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Photo must be less than 5MB");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await res.json();
      setPhotoUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo upload failed");
    } finally {
      setUploading(false);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handlePhotoUpload(file);
  };

  const removePhoto = () => {
    setPhotoUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/parking/violations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          reportedBy,
          licensePlate: form.licensePlate,
          violationType: form.violationType,
          description: form.description || null,
          photoUrl: photoUrl || null,
          latitude: gpsCoords?.lat ?? null,
          longitude: gpsCoords?.lng ?? null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to report violation");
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
          {t("parking.reportViolation")}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Report a parking violation observed on the property.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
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

          {/* Violation Type */}
          <div>
            <label htmlFor="violationType" className="block text-sm font-medium text-gray-700 mb-1">
              Violation Type <span className="text-red-500">*</span>
            </label>
            <select
              id="violationType"
              name="violationType"
              required
              value={form.violationType}
              onChange={handleChange}
              className={inputClass}
            >
              {VIOLATION_TYPES.map((vt) => (
                <option key={vt.value} value={vt.value}>
                  {vt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Additional details about the violation..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Photo Evidence
            </label>
            {photoUrl ? (
              <div className="relative inline-block">
                <img
                  src={photoUrl}
                  alt="Violation photo"
                  className="max-h-48 rounded-lg object-cover border border-gray-200"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute -top-2 -end-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
                    <p className="text-sm text-gray-500">Uploading...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Camera className="h-8 w-8 text-gray-400" />
                    <p className="text-sm text-gray-500">
                      Click to take or upload a photo
                    </p>
                    <p className="text-xs text-gray-400">Max 5MB, images only</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* GPS Coordinates */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              GPS Location
            </label>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
              {gpsStatus === "loading" && (
                <span className="text-gray-500 flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Acquiring location...
                </span>
              )}
              {gpsStatus === "success" && gpsCoords && (
                <span className="text-green-700">
                  {gpsCoords.lat.toFixed(6)}, {gpsCoords.lng.toFixed(6)}
                </span>
              )}
              {gpsStatus === "error" && (
                <span className="text-amber-600">
                  Location unavailable -- violation will be submitted without GPS.
                </span>
              )}
              {gpsStatus === "idle" && (
                <span className="text-gray-400">GPS not supported</span>
              )}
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
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg hover:bg-red-700 font-medium text-sm disabled:opacity-50 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Submitting..." : "Report Violation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
