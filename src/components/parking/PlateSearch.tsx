"use client";

import { useState, FormEvent } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import { Search, Loader2, Car, AlertTriangle, ShieldCheck, XCircle } from "lucide-react";

interface VehicleInfo {
  id: string;
  licensePlate: string;
  make: string;
  model: string;
  color: string;
  ownerName: string;
  ownerUnit: string;
}

interface ViolationInfo {
  id: string;
  violationType: string;
  description: string | null;
  status: string;
  createdAt: string;
}

interface PermitInfo {
  id: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface LookupResult {
  vehicle: VehicleInfo | null;
  violations: ViolationInfo[];
  permits: PermitInfo[];
}

interface PlateSearchProps {
  onResult?: (data: LookupResult) => void;
}

const VIOLATION_LABELS: Record<string, string> = {
  NO_PERMIT: "No Permit",
  EXPIRED_PERMIT: "Expired Permit",
  FIRE_LANE: "Fire Lane",
  HANDICAP: "Handicap Zone",
  RESERVED: "Reserved Spot",
  DOUBLE_PARKED: "Double Parked",
  OTHER: "Other",
};

const STATUS_COLORS: Record<string, string> = {
  OPEN: "bg-red-100 text-red-800",
  WARNING: "bg-yellow-100 text-yellow-800",
  TOW: "bg-orange-100 text-orange-800",
  RESOLVED: "bg-green-100 text-green-800",
  ACTIVE: "bg-green-100 text-green-800",
  EXPIRED: "bg-gray-100 text-gray-600",
};

export default function PlateSearch({ onResult }: PlateSearchProps) {
  const { t } = useTranslation();

  const [plate, setPlate] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!plate.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setSearched(true);

    try {
      const res = await fetch(
        `/api/parking/lookup?plate=${encodeURIComponent(plate.trim())}`
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Lookup failed");
      }

      const data: LookupResult = await res.json();
      setResult(data);
      onResult?.(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const hasNoResults =
    searched && !loading && !error && result && !result.vehicle && result.violations.length === 0;

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            placeholder="Enter license plate..."
            className="w-full rounded-lg border border-gray-300 ps-10 pe-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !plate.trim()}
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Search
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* No Results */}
      {hasNoResults && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
          <XCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-600">No results found</p>
          <p className="text-xs text-gray-400 mt-1">
            No vehicle, violations, or permits match plate &quot;{plate}&quot;.
          </p>
        </div>
      )}

      {/* Results */}
      {result && (result.vehicle || result.violations.length > 0 || result.permits.length > 0) && (
        <div className="space-y-4">
          {/* Vehicle Info Card */}
          {result.vehicle && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3 mb-3">
                <div className="rounded-lg bg-blue-50 p-2">
                  <Car className="h-5 w-5 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Vehicle Information
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Registered vehicle details
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div>
                  <span className="text-gray-500">Plate:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {result.vehicle.licensePlate}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Color:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {result.vehicle.color || "--"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Make:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {result.vehicle.make || "--"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Model:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {result.vehicle.model || "--"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Owner:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {result.vehicle.ownerName || "--"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Unit:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {result.vehicle.ownerUnit || "--"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Active Permits Card */}
          {result.permits.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3 mb-3">
                <div className="rounded-lg bg-green-50 p-2">
                  <ShieldCheck className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Permits ({result.permits.length})
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Active and past permits
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {result.permits.map((permit) => (
                  <div
                    key={permit.id}
                    className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                  >
                    <div>
                      <span className="font-medium text-gray-800">{permit.type}</span>
                      <span className="text-gray-400 mx-1.5">|</span>
                      <span className="text-gray-500">
                        {new Date(permit.startDate).toLocaleDateString()} -{" "}
                        {new Date(permit.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_COLORS[permit.status] ?? "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {permit.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Violation History Card */}
          {result.violations.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3 mb-3">
                <div className="rounded-lg bg-red-50 p-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Violations ({result.violations.length})
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Violation history for this plate
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {result.violations.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-gray-800">
                        {VIOLATION_LABELS[v.violationType] ?? v.violationType}
                      </span>
                      {v.description && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                          {v.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ms-3">
                      <span className="text-xs text-gray-400">
                        {new Date(v.createdAt).toLocaleDateString()}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          STATUS_COLORS[v.status] ?? "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
