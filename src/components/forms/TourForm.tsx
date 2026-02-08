"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createTour, updateTour } from "@/lib/actions";

interface TourFormProps {
  locations: { id: string; name: string }[];
  checkpoints: { id: string; name: string; locationId: string }[];
  tour?: {
    id: string;
    name: string;
    description: string | null;
    locationId: string;
    durationMin: number;
    checkpointIds: string[];
  };
}

export default function TourForm({ locations, checkpoints, tour }: TourFormProps) {
  const isEdit = !!tour;
  const [selectedLocationId, setSelectedLocationId] = useState(tour?.locationId ?? "");
  const [selectedCheckpoints, setSelectedCheckpoints] = useState<string[]>(
    tour?.checkpointIds ?? []
  );

  const filteredCheckpoints = checkpoints.filter(
    (cp) => cp.locationId === selectedLocationId
  );

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLocationId(e.target.value);
    setSelectedCheckpoints([]);
  };

  const handleCheckpointToggle = (cpId: string) => {
    setSelectedCheckpoints((prev) =>
      prev.includes(cpId) ? prev.filter((id) => id !== cpId) : [...prev, cpId]
    );
  };

  const handleSubmit = async (formData: FormData) => {
    // Remove any existing checkpointIds and add our controlled ones
    const fd = new FormData();
    fd.set("name", formData.get("name") as string);
    fd.set("description", formData.get("description") as string);
    fd.set("locationId", formData.get("locationId") as string);
    fd.set("durationMin", formData.get("durationMin") as string);
    selectedCheckpoints.forEach((id) => fd.append("checkpointIds", id));

    if (isEdit) {
      await updateTour(tour.id, fd);
    } else {
      await createTour(fd);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <Link
          href="/dashboard/tours"
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Tours
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Tour" : "New Tour"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Update the tour route and checkpoint sequence."
            : "Create a new guard tour route with checkpoints."}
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
              defaultValue={tour?.name ?? ""}
              placeholder="e.g. Night Patrol Route A"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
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
              defaultValue={tour?.description ?? ""}
              placeholder="Optional description of this tour route..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          {/* Location */}
          <div>
            <label htmlFor="locationId" className="block text-sm font-medium text-gray-700 mb-1">
              Location <span className="text-red-500">*</span>
            </label>
            <select
              id="locationId"
              name="locationId"
              required
              value={selectedLocationId}
              onChange={handleLocationChange}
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

          {/* Duration */}
          <div>
            <label htmlFor="durationMin" className="block text-sm font-medium text-gray-700 mb-1">
              Duration (minutes)
            </label>
            <input
              type="number"
              id="durationMin"
              name="durationMin"
              min="1"
              defaultValue={tour?.durationMin ?? 60}
              placeholder="60"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Checkpoints Multi-Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Checkpoints
            </label>
            {!selectedLocationId ? (
              <p className="text-sm text-gray-400 italic">
                Select a location first to see available checkpoints.
              </p>
            ) : filteredCheckpoints.length === 0 ? (
              <p className="text-sm text-gray-400 italic">
                No checkpoints found for this location.
              </p>
            ) : (
              <div className="border border-gray-200 rounded-lg p-3 space-y-2 max-h-56 overflow-y-auto">
                {filteredCheckpoints.map((cp) => (
                  <label
                    key={cp.id}
                    className="flex items-center gap-2.5 p-2 rounded-md hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCheckpoints.includes(cp.id)}
                      onChange={() => handleCheckpointToggle(cp.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{cp.name}</span>
                  </label>
                ))}
              </div>
            )}
            {selectedCheckpoints.length > 0 && (
              <p className="mt-1.5 text-xs text-gray-500">
                {selectedCheckpoints.length} checkpoint{selectedCheckpoints.length !== 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/dashboard/tours"
              className="text-gray-600 hover:text-gray-800 px-4 py-2.5 text-sm font-medium"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              {isEdit ? "Update Tour" : "Create Tour"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
