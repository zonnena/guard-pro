"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createCheckpoint, updateCheckpoint } from "@/lib/actions";

interface CheckpointFormProps {
  locations: { id: string; name: string }[];
  checkpoint?: {
    id: string;
    name: string;
    locationId: string;
    instructions: string | null;
    latitude: number | null;
    longitude: number | null;
  };
}

export default function CheckpointForm({ locations, checkpoint }: CheckpointFormProps) {
  const isEdit = !!checkpoint;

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

          {/* Location */}
          <div>
            <label htmlFor="locationId" className="block text-sm font-medium text-gray-700 mb-1">
              Location <span className="text-red-500">*</span>
            </label>
            <select
              id="locationId"
              name="locationId"
              required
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
                defaultValue={checkpoint?.latitude ?? ""}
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
                defaultValue={checkpoint?.longitude ?? ""}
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
