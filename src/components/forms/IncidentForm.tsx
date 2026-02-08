"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createIncident, updateIncident } from "@/lib/actions";
import ImageUpload from "@/components/ImageUpload";

interface IncidentFormProps {
  locations: { id: string; name: string }[];
  users: { id: string; name: string }[];
  incident?: {
    id: string;
    title: string;
    description: string;
    severity: string;
    status: string;
    locationId: string | null;
    reportedBy: string;
    photoUrl?: string | null;
  };
}

export default function IncidentForm({ locations, users, incident }: IncidentFormProps) {
  const isEdit = !!incident;

  const handleSubmit = async (formData: FormData) => {
    if (isEdit) {
      await updateIncident(incident.id, formData);
    } else {
      await createIncident(formData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <Link
          href="/dashboard/incidents"
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Incidents
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? "Edit Incident" : "Report Incident"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Update the incident details and status."
            : "Report a new security incident."}
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form action={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              defaultValue={incident?.title ?? ""}
              placeholder="e.g. Unauthorized access attempt at Gate B"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              required
              defaultValue={incident?.description ?? ""}
              placeholder="Describe the incident in detail..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          {/* Photo Evidence */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Photo Evidence
            </label>
            <ImageUpload name="photoUrl" currentUrl={incident?.photoUrl} />
          </div>

          {/* Severity & Status */}
          <div className={`grid gap-4 ${isEdit ? "grid-cols-2" : "grid-cols-1"}`}>
            <div>
              <label htmlFor="severity" className="block text-sm font-medium text-gray-700 mb-1">
                Severity <span className="text-red-500">*</span>
              </label>
              <select
                id="severity"
                name="severity"
                required
                defaultValue={incident?.severity ?? "LOW"}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            {isEdit && (
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="status"
                  name="status"
                  required
                  defaultValue={incident?.status ?? "OPEN"}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            )}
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
              defaultValue={incident?.locationId ?? ""}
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

          {/* Reported By */}
          <div>
            <label htmlFor="reportedBy" className="block text-sm font-medium text-gray-700 mb-1">
              Reported By <span className="text-red-500">*</span>
            </label>
            <select
              id="reportedBy"
              name="reportedBy"
              required
              defaultValue={incident?.reportedBy ?? ""}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="">Select a user...</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/dashboard/incidents"
              className="text-gray-600 hover:text-gray-800 px-4 py-2.5 text-sm font-medium"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm"
            >
              {isEdit ? "Update Incident" : "Report Incident"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
