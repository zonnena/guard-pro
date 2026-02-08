"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import PlateSearch from "@/components/parking/PlateSearch";
import { ArrowLeft, Car, AlertTriangle, ShieldCheck } from "lucide-react";

interface ViolationItem {
  id: string;
  violationType: string;
  status: string;
  description: string | null;
  createdAt: string;
  reporter: { id: string; name: string } | null;
}

interface PermitItem {
  id: string;
  type: string;
  startDate: string;
  endDate: string | null;
  active: boolean;
}

interface VehicleResult {
  id: string;
  licensePlate: string;
  make: string | null;
  model: string | null;
  color: string | null;
  ownerName: string | null;
  ownerUnit: string | null;
  permitNumber: string | null;
  permitExpiry: string | null;
  active: boolean;
  property: { id: string; name: string } | null;
  violations: ViolationItem[];
  permits: PermitItem[];
}

interface UnregisteredViolation {
  id: string;
  licensePlate: string;
  violationType: string;
  status: string;
  description: string | null;
  createdAt: string;
  property: { id: string; name: string } | null;
  reporter: { id: string; name: string } | null;
}

interface FullLookupResult {
  vehicles: VehicleResult[];
  unregisteredViolations: UnregisteredViolation[];
}

const statusColors: Record<string, string> = {
  OPEN: "bg-red-50 text-red-700",
  WARNING: "bg-amber-50 text-amber-700",
  TOW: "bg-purple-50 text-purple-700",
  RESOLVED: "bg-green-50 text-green-700",
};

export default function OfficerParkingLookupPage() {
  const { t } = useTranslation();
  const [results, setResults] = useState<FullLookupResult | null>(null);

  // PlateSearch calls onResult with its own shape; we intercept it and
  // fetch the full lookup data ourselves for the richer display below.
  const handlePlateSearchResult = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (data: any) => {
      // The PlateSearch already queried /api/parking/lookup. The raw API
      // returns { vehicles, unregisteredViolations } but PlateSearch
      // reshapes this internally. We re-fetch so we get the full shape.
      // Extract the plate from the data that was already found.
      let plate = "";
      if (data?.vehicle?.licensePlate) {
        plate = data.vehicle.licensePlate;
      } else if (data?.violations?.length > 0) {
        // If no vehicle but violations exist, grab plate from input
        // The PlateSearch component already did the search, but we want
        // the raw API shape. We'll try from the violations.
        plate = "";
      }

      // If we got a plate, re-fetch the raw data for our display
      if (plate) {
        try {
          const res = await fetch(
            `/api/parking/lookup?plate=${encodeURIComponent(plate)}`
          );
          if (res.ok) {
            const fullData = await res.json();
            setResults(fullData);
            return;
          }
        } catch {
          // fall through
        }
      }

      // Fallback: adapt the PlateSearch shape to our display
      if (data?.vehicle) {
        setResults({
          vehicles: [
            {
              ...data.vehicle,
              permitNumber: null,
              permitExpiry: null,
              active: true,
              property: null,
              violations: data.violations || [],
              permits: data.permits || [],
            },
          ],
          unregisteredViolations: [],
        });
      } else if (data?.violations?.length > 0) {
        setResults({
          vehicles: [],
          unregisteredViolations: data.violations.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (v: any) => ({
              ...v,
              licensePlate: v.licensePlate || "",
              property: null,
              reporter: null,
            })
          ),
        });
      } else {
        setResults({ vehicles: [], unregisteredViolations: [] });
      }
    },
    []
  );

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
        <h1 className="text-xl font-bold text-slate-800">
          {t("parking.lookup")}
        </h1>
      </div>

      {/* Search */}
      <PlateSearch onResult={handlePlateSearchResult} />

      {/* Extended Results */}
      {results && (
        <div className="mt-6 space-y-4">
          {results.vehicles.length === 0 &&
            results.unregisteredViolations.length === 0 && (
              <div className="text-center py-8">
                <Car className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">
                  No vehicles found matching this plate
                </p>
              </div>
            )}

          {/* Registered Vehicles */}
          {results.vehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
            >
              {/* Vehicle Info */}
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                      <Car className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-lg tracking-wider">
                        {vehicle.licensePlate}
                      </p>
                      <p className="text-sm text-slate-500">
                        {[vehicle.color, vehicle.make, vehicle.model]
                          .filter(Boolean)
                          .join(" ") || "Unknown vehicle"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                      vehicle.active
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {vehicle.active ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {vehicle.ownerName && (
                    <div>
                      <p className="text-xs text-slate-400">Owner</p>
                      <p className="text-sm font-medium text-slate-700">
                        {vehicle.ownerName}
                      </p>
                    </div>
                  )}
                  {vehicle.ownerUnit && (
                    <div>
                      <p className="text-xs text-slate-400">Unit</p>
                      <p className="text-sm font-medium text-slate-700">
                        {vehicle.ownerUnit}
                      </p>
                    </div>
                  )}
                  {vehicle.property && (
                    <div>
                      <p className="text-xs text-slate-400">Property</p>
                      <p className="text-sm font-medium text-slate-700">
                        {vehicle.property.name}
                      </p>
                    </div>
                  )}
                  {vehicle.permitNumber && (
                    <div>
                      <p className="text-xs text-slate-400">Permit</p>
                      <p className="text-sm font-medium text-slate-700">
                        {vehicle.permitNumber}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Permits */}
              {vehicle.permits.length > 0 && (
                <div className="p-4 border-b border-slate-100 bg-green-50/30">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-semibold text-green-800">
                      Permits ({vehicle.permits.length})
                    </p>
                  </div>
                  <div className="space-y-2">
                    {vehicle.permits.map((permit) => (
                      <div
                        key={permit.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-slate-700">{permit.type}</span>
                        <span
                          className={`text-xs font-medium ${
                            permit.active
                              ? "text-green-600"
                              : "text-slate-400"
                          }`}
                        >
                          {permit.active ? "Active" : "Expired"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Violation History */}
              {vehicle.violations.length > 0 && (
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <p className="text-sm font-semibold text-slate-800">
                      Violations ({vehicle.violations.length})
                    </p>
                  </div>
                  <div className="space-y-2">
                    {vehicle.violations.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <div>
                          <span className="text-slate-700">
                            {v.violationType.replace(/_/g, " ")}
                          </span>
                          <span className="text-xs text-slate-400 ms-2">
                            {new Date(v.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            statusColors[v.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {v.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {vehicle.violations.length === 0 && (
                <div className="p-4">
                  <p className="text-sm text-slate-400">
                    No violations on record
                  </p>
                </div>
              )}
            </div>
          ))}

          {/* Unregistered violations */}
          {results.unregisteredViolations.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <p className="text-sm font-semibold text-slate-800">
                  Unregistered Vehicle Violations
                </p>
              </div>
              <div className="space-y-2">
                {results.unregisteredViolations.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between text-sm py-2 border-b border-slate-100 last:border-0"
                  >
                    <div>
                      <p className="text-slate-700">
                        {v.violationType.replace(/_/g, " ")}
                      </p>
                      <p className="text-xs text-slate-400">
                        {v.property?.name} &middot;{" "}
                        {new Date(v.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        statusColors[v.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {v.status}
                    </span>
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
