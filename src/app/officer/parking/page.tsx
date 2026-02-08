"use client";

import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import { Search, AlertTriangle, AlertCircle, Truck } from "lucide-react";

const actions = [
  {
    href: "/officer/parking/lookup",
    labelKey: "parking.lookup" as const,
    description: "Search for a vehicle by license plate number",
    icon: Search,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    href: "/officer/parking/report",
    labelKey: "parking.reportViolation" as const,
    description: "Report an unauthorized or illegally parked vehicle",
    icon: AlertTriangle,
    iconBg: "bg-red-50",
    iconColor: "text-red-600",
  },
  {
    href: "/officer/parking/warn",
    labelKey: "parking.warn" as const,
    description: "Issue a digital warning notice to a vehicle owner",
    icon: AlertCircle,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
  {
    href: "/officer/parking/tow",
    labelKey: "parking.tow" as const,
    description: "Request tow service for a violating vehicle",
    icon: Truck,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
];

export default function OfficerParkingPage() {
  const { t } = useTranslation();

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-1">
        {t("officer.parking")}
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        {t("parking.title")}
      </p>

      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className="flex flex-col items-center text-center bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md hover:border-slate-300 transition-all"
            >
              <div
                className={`w-12 h-12 rounded-xl ${action.iconBg} flex items-center justify-center mb-3`}
              >
                <Icon className={`w-6 h-6 ${action.iconColor}`} />
              </div>
              <p className="text-sm font-semibold text-slate-800 mb-1">
                {t(action.labelKey)}
              </p>
              <p className="text-xs text-slate-500 leading-tight">
                {action.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
