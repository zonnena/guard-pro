"use client";

import { useState, useEffect } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import { Calendar, Building2 } from "lucide-react";

interface Property {
  id: string;
  name: string;
}

interface ReportFiltersProps {
  onFilterChange: (filters: { propertyId: string; date: string }) => void;
  showDateFilter?: boolean;
}

export default function ReportFilters({
  onFilterChange,
  showDateFilter = true,
}: ReportFiltersProps) {
  const { t } = useTranslation();
  const [properties, setProperties] = useState<Property[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((data) => setProperties(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (propertyId) {
      onFilterChange({ propertyId, date });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyId, date]);

  return (
    <div className="flex flex-wrap items-center gap-4 mb-6">
      <div className="flex items-center gap-2">
        <Building2 className="w-4 h-4 text-slate-500" />
        <select
          value={propertyId}
          onChange={(e) => setPropertyId(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        >
          <option value="">{t("officer.selectProperty")}</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      {showDateFilter && (
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-500" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          />
        </div>
      )}
    </div>
  );
}
