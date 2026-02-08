"use client";

import { useFormStatus } from "react-dom";
import { useState } from "react";
import dynamic from "next/dynamic";

const MapPicker = dynamic(() => import("@/components/MapPicker"), { ssr: false });

function SubmitButton({ isEdit }: { isEdit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
    >
      {pending ? "Saving..." : isEdit ? "Update Property" : "Create Property"}
    </button>
  );
}

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Asia/Jerusalem",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
];

interface PropertyFormProps {
  property?: {
    id: string;
    name: string;
    address: string;
    lat: number | null;
    lng: number | null;
    description: string | null;
    gpsRadius: number;
    timezone: string;
    companyId: string;
  };
  companies: { id: string; name: string }[];
  action: (formData: FormData) => void;
}

export default function PropertyForm({ property, companies, action }: PropertyFormProps) {
  const [lat, setLat] = useState(property?.lat?.toString() || "");
  const [lng, setLng] = useState(property?.lng?.toString() || "");

  const handleMapClick = (newLat: number, newLng: number) => {
    setLat(newLat.toString());
    setLng(newLng.toString());
  };

  return (
    <form action={action} className="space-y-6 max-w-2xl">
      <div>
        <label htmlFor="companyId" className="block text-sm font-medium text-slate-700 mb-1">
          Company *
        </label>
        <select
          id="companyId"
          name="companyId"
          required
          defaultValue={property?.companyId || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Select company...</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
          Property Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          defaultValue={property?.name || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Property name"
        />
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
          Address *
        </label>
        <input
          type="text"
          id="address"
          name="address"
          required
          defaultValue={property?.address || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Property address"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Location (click map to set)
        </label>
        <div className="h-64 rounded-lg overflow-hidden border border-slate-300 mb-3">
          <MapPicker
            latitude={lat ? parseFloat(lat) : null}
            longitude={lng ? parseFloat(lng) : null}
            onChange={handleMapClick}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="lat" className="block text-xs text-slate-500 mb-1">Latitude</label>
            <input
              type="number"
              step="any"
              id="lat"
              name="lat"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label htmlFor="lng" className="block text-xs text-slate-500 mb-1">Longitude</label>
            <input
              type="number"
              step="any"
              id="lng"
              name="lng"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={property?.description || ""}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Property description"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="gpsRadius" className="block text-sm font-medium text-slate-700 mb-1">
            GPS Radius (meters)
          </label>
          <input
            type="number"
            id="gpsRadius"
            name="gpsRadius"
            min="10"
            max="500"
            defaultValue={property?.gpsRadius ?? 50}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-slate-700 mb-1">
            Timezone
          </label>
          <select
            id="timezone"
            name="timezone"
            defaultValue={property?.timezone || "UTC"}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>{tz}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-4 pt-4">
        <SubmitButton isEdit={!!property} />
      </div>
    </form>
  );
}
