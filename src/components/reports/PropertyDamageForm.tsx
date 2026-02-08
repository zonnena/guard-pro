"use client";

import { useState } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import { Upload, Loader2 } from "lucide-react";

interface PropertyDamageFormProps {
  propertyId: string;
  onSuccess?: () => void;
}

export default function PropertyDamageForm({
  propertyId,
  onSuccess,
}: PropertyDamageFormProps) {
  const { t } = useTranslation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [itemsDamaged, setItemsDamaged] = useState("");
  const [location, setLocation] = useState("");
  const [witnessName, setWitnessName] = useState("");
  const [witnessContact, setWitnessContact] = useState("");
  const [emergencyServicesCalled, setEmergencyServicesCalled] = useState(false);
  const [emergencyServicesDetails, setEmergencyServicesDetails] = useState("");
  const [actionsTaken, setActionsTaken] = useState("");
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) return;

    setSubmitting(true);
    setError("");

    try {
      // Upload photos first
      const photoUrls: string[] = [];

      if (photos && photos.length > 0) {
        for (let i = 0; i < photos.length; i++) {
          const formData = new FormData();
          formData.append("file", photos[i]);
          const uploadRes = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });
          if (!uploadRes.ok) throw new Error("Photo upload failed");
          const uploadData = await uploadRes.json();
          if (uploadData.url) {
            photoUrls.push(uploadData.url);
          }
        }
      }

      // Submit damage report
      const res = await fetch("/api/reports/property-damage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          title,
          description,
          itemsDamaged,
          location,
          witnessName,
          witnessContact,
          emergencyServicesCalled,
          emergencyServicesDetails: emergencyServicesCalled
            ? emergencyServicesDetails
            : "",
          actionsTaken,
          photoUrls,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to submit report");
      }

      // Reset form
      setTitle("");
      setDescription("");
      setItemsDamaged("");
      setLocation("");
      setWitnessName("");
      setWitnessContact("");
      setEmergencyServicesCalled(false);
      setEmergencyServicesDetails("");
      setActionsTaken("");
      setPhotos(null);

      // Reset file input
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className={labelClass}>Title *</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Brief title for the damage report"
          className={inputClass}
        />
      </div>

      {/* Description */}
      <div>
        <label className={labelClass}>{t("common.description")} *</label>
        <textarea
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Detailed description of the damage"
          className={inputClass}
        />
      </div>

      {/* Items Damaged */}
      <div>
        <label className={labelClass}>Items Damaged</label>
        <textarea
          value={itemsDamaged}
          onChange={(e) => setItemsDamaged(e.target.value)}
          rows={2}
          placeholder="List of damaged items (one per line)"
          className={inputClass}
        />
      </div>

      {/* Location */}
      <div>
        <label className={labelClass}>Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Where the damage occurred"
          className={inputClass}
        />
      </div>

      {/* Witness Info - 2 columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Witness Name</label>
          <input
            type="text"
            value={witnessName}
            onChange={(e) => setWitnessName(e.target.value)}
            placeholder="Name of witness (if any)"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Witness Contact</label>
          <input
            type="text"
            value={witnessContact}
            onChange={(e) => setWitnessContact(e.target.value)}
            placeholder="Phone or email"
            className={inputClass}
          />
        </div>
      </div>

      {/* Emergency Services */}
      <div className="space-y-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={emergencyServicesCalled}
            onChange={(e) => setEmergencyServicesCalled(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-slate-700">
            Emergency services were called
          </span>
        </label>
        {emergencyServicesCalled && (
          <div>
            <label className={labelClass}>Emergency Services Details</label>
            <input
              type="text"
              value={emergencyServicesDetails}
              onChange={(e) => setEmergencyServicesDetails(e.target.value)}
              placeholder="Which services, case number, etc."
              className={inputClass}
            />
          </div>
        )}
      </div>

      {/* Actions Taken */}
      <div>
        <label className={labelClass}>Actions Taken</label>
        <textarea
          value={actionsTaken}
          onChange={(e) => setActionsTaken(e.target.value)}
          rows={3}
          placeholder="What actions have been taken so far"
          className={inputClass}
        />
      </div>

      {/* Photos */}
      <div>
        <label className={labelClass}>Photos</label>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span>Choose files</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setPhotos(e.target.files)}
              className="hidden"
            />
          </label>
          {photos && photos.length > 0 && (
            <span className="text-sm text-slate-500">
              {photos.length} file{photos.length > 1 ? "s" : ""} selected
            </span>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting || !propertyId}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? "Submitting..." : "Submit Report"}
        </button>
      </div>
    </form>
  );
}
