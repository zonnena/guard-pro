"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import {
  Car,
  Plus,
  Eye,
  Loader2,
  FolderOpen,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";

interface PropertyItem {
  id: string;
  name: string;
}

interface VehicleItem {
  id: string;
  licensePlate: string;
  make: string | null;
  model: string | null;
  color: string | null;
  ownerName: string | null;
  ownerUnit: string | null;
  active: boolean;
  property: { id: string; name: string } | null;
}

export default function DashboardVehiclesPage() {
  const { t } = useTranslation();
  const [vehicles, setVehicles] = useState<VehicleItem[]>([]);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [propertyFilter, setPropertyFilter] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Add form state
  const [formPropertyId, setFormPropertyId] = useState("");
  const [formPlate, setFormPlate] = useState("");
  const [formMake, setFormMake] = useState("");
  const [formModel, setFormModel] = useState("");
  const [formColor, setFormColor] = useState("");
  const [formOwner, setFormOwner] = useState("");
  const [formUnit, setFormUnit] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((data) => setProperties(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (propertyFilter) params.set("propertyId", propertyFilter);

    fetch(`/api/parking/vehicles?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => setVehicles(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [propertyFilter]);

  const handleAddVehicle = async () => {
    if (!formPropertyId || !formPlate.trim()) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/parking/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: formPropertyId,
          licensePlate: formPlate.trim().toUpperCase(),
          make: formMake || null,
          model: formModel || null,
          color: formColor || null,
          ownerName: formOwner || null,
          ownerUnit: formUnit || null,
        }),
      });

      if (res.ok) {
        const newVehicle = await res.json();
        setVehicles((prev) => [newVehicle, ...prev]);
        setShowAddForm(false);
        setFormPlate("");
        setFormMake("");
        setFormModel("");
        setFormColor("");
        setFormOwner("");
        setFormUnit("");
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("parking.vehicles")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage registered vehicles across your properties
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          {showAddForm ? (
            <X className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {showAddForm ? "Cancel" : "Add Vehicle"}
        </button>
      </div>

      {/* Add Vehicle Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Add New Vehicle
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Property *
              </label>
              <select
                value={formPropertyId}
                onChange={(e) => setFormPropertyId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select property...</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                License Plate *
              </label>
              <input
                type="text"
                value={formPlate}
                onChange={(e) => setFormPlate(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase tracking-wider font-mono"
                placeholder="ABC 1234"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Make
              </label>
              <input
                type="text"
                value={formMake}
                onChange={(e) => setFormMake(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Toyota"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Model
              </label>
              <input
                type="text"
                value={formModel}
                onChange={(e) => setFormModel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Camry"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Color
              </label>
              <input
                type="text"
                value={formColor}
                onChange={(e) => setFormColor(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="White"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Owner Name
              </label>
              <input
                type="text"
                value={formOwner}
                onChange={(e) => setFormOwner(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Unit
              </label>
              <input
                type="text"
                value={formUnit}
                onChange={(e) => setFormUnit(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="A101"
              />
            </div>
          </div>
          <button
            onClick={handleAddVehicle}
            disabled={submitting || !formPropertyId || !formPlate.trim()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add Vehicle
          </button>
        </div>
      )}

      {/* Property Filter */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-slate-600">
          Filter by Property:
        </label>
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Properties</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Vehicles Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="rounded-full bg-slate-100 p-4 mb-4">
              <FolderOpen className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-sm font-medium text-slate-900">
              No vehicles registered
            </h3>
            <p className="mt-1 text-sm text-slate-500 text-center max-w-sm">
              Add vehicles to track parking registrations across your
              properties.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    License Plate
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Make / Model
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Color
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Owner
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Property
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-end text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {vehicles.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                          <Car className="h-4 w-4 text-blue-600" />
                        </div>
                        <span className="text-sm font-mono font-bold text-slate-800 tracking-wider">
                          {vehicle.licensePlate}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {[vehicle.make, vehicle.model].filter(Boolean).join(" ") ||
                        "\u2014"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {vehicle.color || "\u2014"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {vehicle.ownerName || "\u2014"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                      {vehicle.property?.name || "\u2014"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          vehicle.active
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {vehicle.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-end">
                      <Link
                        href={`/dashboard/parking/vehicles/${vehicle.id}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors inline-flex"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
