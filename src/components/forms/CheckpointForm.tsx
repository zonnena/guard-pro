"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, MapPin, Loader2 } from "lucide-react";
import { createCheckpoint, updateCheckpoint } from "@/lib/actions";

const MapPicker = dynamic(() => import("@/components/MapPicker"), { ssr: false });

interface CheckpointFormProps {
  locations: { id: string; name: string }[];
  properties: { id: string; name: string; lat: number | null; lng: number | null }[];
  checkpoint?: {
    id: string;
    name: string;
    locationId: string | null;
    propertyId: string | null;
    instructions: string | null;
    latitude: number | null;
    longitude: number | null;
  };
}

type GpsStatus = "idle" | "loading" | "error";

export default function CheckpointForm({ locations, properties, checkpoint }: CheckpointFormProps) {
  const isEdit = !!checkpoint;

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    checkpoint?.propertyId ?? ""
  );
  const [latitude, setLatitude] = useState<string>(
    checkpoint?.latitude != null ? String(checkpoint.latitude) : ""
  );
  const [longitude, setLongitude] = useState<string>(
    checkpoint?.longitude != null ? String(checkpoint.longitude) : ""
  );
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>("idle");
  const [gpsError, setGpsError] = useState<string>("");

  const selectedProperty = properties.find((p) => p.id === selectedPropertyId);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("error");
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }

    setGpsStatus("loading");
    setGpsError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(String(position.coords.latitude));
        setLongitude(String(position.coords.longitude));
        setGpsStatus("idle");
      },
      (error) => {
        setGpsStatus("error");
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGpsError("Location permission denied. Please allow access in your browser settings.");
            break;
          case error.POSITION_UNAVAILABLE:
            setGpsError("Location information is unavailable.");
            break;
          case error.TIMEOUT:
            setGpsError("Location request timed out. Please try again.");
            break;
          default:
            setGpsError("An unknown error occurred while getting your location.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapClick = (lat: number, lng: number) => {
    setLatitude(String(lat));
    setLongitude(String(lng));
  };

  const handleSubmit = async (formData: FormData) => {
    if (isEdit) {
      await updateCheckpoint(checkpoint.id, formData);
    } else {
      await createCheckpoint(formData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <Link
          href="/dashboard/checkpoints"
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Checkpoints
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Checkpoint" : "New Checkpoint"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Update the checkpoint details below."
            : "Add a new QR-code checkpoint to a location."}
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form action={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              defaultValue={checkpoint?.name ?? ""}
              placeholder="e.g. Main Entrance Gate"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Property */}
          <div>
            <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
              Property <span className="text-red-500">*</span>
            </label>
            <select
              id="propertyId"
              name="propertyId"
              required
              value={selectedPropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="">Select a property...</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location (legacy) */}
          <div>
            <label htmlFor="locationId" className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <select
              id="locationId"
              name="locationId"
              defaultValue={checkpoint?.locationId ?? ""}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="">Select a location...</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Instructions */}
          <div>
            <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-1">
              Instructions
            </label>
            <textarea
              id="instructions"
              name="instructions"
              rows={4}
              defaultValue={checkpoint?.instructions ?? ""}
              placeholder="Instructions for the guard when scanning this checkpoint..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          {/* GPS Button */}
          <div>
            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsStatus === "loading"}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {gpsStatus === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
              {gpsStatus === "loading" ? "Getting location..." : "Use My GPS"}
            </button>
            {gpsStatus === "error" && gpsError && (
              <p className="mt-1.5 text-sm text-red-600">{gpsError}</p>
            )}
          </div>

          {/* Map Picker */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pick on Map
            </label>
            <MapPicker
              latitude={latitude ? parseFloat(latitude) : null}
              longitude={longitude ? parseFloat(longitude) : null}
              onChange={handleMapClick}
              focusLat={selectedProperty?.lat}
              focusLng={selectedProperty?.lng}
            />
          </div>

          {/* Latitude & Longitude */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="latitude" className="block text-sm font-medium text-gray-700 mb-1">
                Latitude
              </label>
              <input
                type="number"
                id="latitude"
                name="latitude"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="e.g. 40.7128"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label htmlFor="longitude" className="block text-sm font-medium text-gray-700 mb-1">
                Longitude
              </label>
              <input
                type="number"
                id="longitude"
                name="longitude"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="e.g. -74.0060"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/dashboard/checkpoints"
              className="text-gray-600 hover:text-gray-800 px-4 py-2.5 text-sm font-medium"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              {isEdit ? "Update Checkpoint" : "Create Checkpoint"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
