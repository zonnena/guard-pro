"use client";

import { useTranslation } from "@/components/DirectionProvider";
import { AlertTriangle, CheckCircle2, AlertCircle, Truck, Clock } from "lucide-react";

interface Violation {
  id: string;
  licensePlate: string;
  violationType: string;
  description: string | null;
  status: string;
  createdAt: string;
  reporter?: { name: string } | null;
}

interface ViolationHistoryProps {
  violations: Violation[];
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

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: typeof AlertCircle }> = {
  OPEN: {
    color: "text-red-700",
    bg: "bg-red-100 text-red-800 border-red-200",
    icon: AlertCircle,
  },
  WARNING: {
    color: "text-yellow-700",
    bg: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Clock,
  },
  TOW: {
    color: "text-orange-700",
    bg: "bg-orange-100 text-orange-800 border-orange-200",
    icon: Truck,
  },
  RESOLVED: {
    color: "text-green-700",
    bg: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle2,
  },
};

function formatViolationType(type: string): string {
  return VIOLATION_LABELS[type] ?? type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] ?? {
    color: "text-gray-700",
    bg: "bg-gray-100 text-gray-700 border-gray-200",
    icon: AlertCircle,
  };
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.bg}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

export default function ViolationHistory({ violations }: ViolationHistoryProps) {
  const { t } = useTranslation();

  if (violations.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-600">No violations found</p>
        <p className="text-xs text-gray-400 mt-1">
          There are no parking violations to display.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Desktop table view */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-start py-3 px-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                License Plate
              </th>
              <th className="text-start py-3 px-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Violation
              </th>
              <th className="text-start py-3 px-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Description
              </th>
              <th className="text-start py-3 px-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Reporter
              </th>
              <th className="text-start py-3 px-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Date
              </th>
              <th className="text-start py-3 px-3 font-medium text-gray-500 text-xs uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {violations.map((v) => (
              <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-3 font-mono font-medium text-gray-900">
                  {v.licensePlate}
                </td>
                <td className="py-3 px-3 text-gray-700">
                  {formatViolationType(v.violationType)}
                </td>
                <td className="py-3 px-3 text-gray-500 max-w-[200px] truncate">
                  {v.description || "--"}
                </td>
                <td className="py-3 px-3 text-gray-600">
                  {v.reporter?.name || "--"}
                </td>
                <td className="py-3 px-3 text-gray-500 whitespace-nowrap">
                  {new Date(v.createdAt).toLocaleDateString()}{" "}
                  <span className="text-gray-400">
                    {new Date(v.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <StatusBadge status={v.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {violations.map((v) => (
          <div
            key={v.id}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-sm font-semibold text-gray-900">
                {v.licensePlate}
              </span>
              <StatusBadge status={v.status} />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              {formatViolationType(v.violationType)}
            </p>
            {v.description && (
              <p className="text-xs text-gray-500 mb-2 line-clamp-2">{v.description}</p>
            )}
            <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
              <span>
                {v.reporter?.name || "Unknown reporter"}
              </span>
              <span>
                {new Date(v.createdAt).toLocaleDateString()}{" "}
                {new Date(v.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
