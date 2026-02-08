"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import ImageUpload from "@/components/ImageUpload";
import {
  ArrowLeft,
  Truck,
  Search,
  Car,
  Loader2,
  CheckCircle,
  ShieldAlert,
} from "lucide-react";

const VIOLATION_TYPES = [
  { value: "NO_PERMIT", label: "No Permit" },
  { value: "EXPIRED_PERMIT", label: "Expired Permit" },
  { value: "FIRE_LANE", label: "Fire Lane" },
  { value: "HANDICAP", label: "Handicap Zone" },
  { value: "RESERVED", label: "Reserved Spot" },
  { value: "DOUBLE_PARKED", label: "Double Parked" },
  { value: "OTHER", label: "Other" },
];

interface VehicleInfo {
  id: string;
  licensePlate: string;
  make: string | null;
  model: string | null;
  color: string | null;
  ownerName: string | null;
  ownerUnit: string | null;
  property: { id: string; name: string } | null;
}

interface ShiftData {
  id: string;
  property: { id: string; name: string };
}

export default function OfficerParkingTowPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const router = useRouter();
  const userId = session?.user?.id;

  const [activeShift, setActiveShift] = useState<ShiftData | null>(null);
  const [loadingShift, setLoadingShift] = useState(true);

  const [plate, setPlate] = useState("");
  const [searching, setSearching] = useState(false);
  const [vehicle, setVehicle] = useState<VehicleInfo | null>(null);
  const [searchDone, setSearchDone] = useState(false);

  const [violationType, setViolationType] = useState("NO_PERMIT");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const fetchShift = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/shifts?userId=${userId}`);
      const data = await res.json();
      setActiveShift(data);
    } catch {
      // ignore
    } finally {
      setLoadingShift(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchShift();
  }, [fetchShift]);

  const handleLookup = async () => {
    if (!plate.trim()) return;
    setSearching(true);
    setVehicle(null);
    setSearchDone(false);

    try {
      const res = await fetch(
        `/api/parking/lookup?plate=${encodeURIComponent(plate.trim())}`
      );
      const data = await res.json();
      if (data.vehicles && data.vehicles.length > 0) {
        setVehicle(data.vehicles[0]);
      }
    } catch {
      // ignore
    } finally {
      setSearching(false);
      setSearchDone(true);
    }
  };

  const handleSubmit = async () => {
    if (!plate.trim() || !userId || !activeShift) return;
    setSubmitting(true);

    // Read photo URL from the hidden input
    const photoInput = document.querySelector(
      'input[name="photoUrl"]'
    ) as HTMLInputElement | null;
    const photoUrl = photoInput?.value || null;

    try {
      const res = await fetch("/api/parking/violations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: activeShift.property.id,
          vehicleId: vehicle?.id || null,
          licensePlate: plate.trim().toUpperCase(),
          violationType,
          description: description || null,
          photoUrl,
          reportedBy: userId,
          status: "TOW",
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => {
          router.push("/officer/parking");
        }, 2000);
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingShift) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/officer/parking"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-purple-500" />
          <h1 className="text-xl font-bold text-slate-800">
            {t("parking.tow")}
          </h1>
        </div>
      </div>

      {/* Success banner */}
      {submitted && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700">
          <CheckCircle className="w-5 h-5" />
          <span className="text-sm font-medium">
            Tow request submitted successfully!
          </span>
        </div>
      )}

      {/* No shift warning */}
      {!activeShift ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <p className="font-medium text-amber-800 mb-1">
            Start a shift to request a tow
          </p>
          <p className="text-sm text-amber-600">
            You must have an active shift before you can request a tow.
          </p>
          <Link
            href="/officer"
            className="inline-block mt-4 px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
          >
            Go to Shift Start
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* License Plate Input */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {t("parking.licensePlate")}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="Enter plate number..."
                className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase tracking-wider font-mono"
                onKeyDown={(e) => e.key === "Enter" && handleLookup()}
              />
              <button
                onClick={handleLookup}
                disabled={searching || !plate.trim()}
                className="px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {searching ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Vehicle Info */}
          {searchDone && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              {vehicle ? (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Car className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">
                      {vehicle.licensePlate}
                    </p>
                    <p className="text-sm text-slate-500">
                      {[vehicle.color, vehicle.make, vehicle.model]
                        .filter(Boolean)
                        .join(" ") || "Unknown vehicle"}
                    </p>
                    {vehicle.ownerName && (
                      <p className="text-sm text-slate-500">
                        Owner: {vehicle.ownerName}
                        {vehicle.ownerUnit ? ` (Unit ${vehicle.ownerUnit})` : ""}
                      </p>
                    )}
                    {vehicle.property && (
                      <p className="text-xs text-slate-400 mt-1">
                        {vehicle.property.name}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Vehicle not registered. Tow request will be filed by plate
                  number.
                </p>
              )}
            </div>
          )}

          {/* Reason */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Tow Reason
            </label>
            <select
              value={violationType}
              onChange={(e) => setViolationType(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {VIOLATION_TYPES.map((vt) => (
                <option key={vt.value} value={vt.value}>
                  {vt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describe the situation and reason for tow..."
            />
          </div>

          {/* Photo Evidence */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Photo Evidence
            </label>
            <ImageUpload name="photoUrl" />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting || !plate.trim() || submitted}
            className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Truck className="w-5 h-5" />
            )}
            Request Tow
          </button>
        </div>
      )}
    </div>
  );
}
