"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import {
  Car,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  Loader2,
} from "lucide-react";

interface Stats {
  totalVehicles: number;
  activeViolations: number;
  activePermits: number;
}

export default function DashboardParkingPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<Stats>({
    totalVehicles: 0,
    activeViolations: 0,
    activePermits: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [vehiclesRes, violationsRes, permitsRes] = await Promise.all([
          fetch("/api/parking/vehicles"),
          fetch("/api/parking/violations?status=OPEN"),
          fetch("/api/parking/permits?active=true"),
        ]);

        const vehicles = await vehiclesRes.json();
        const violations = await violationsRes.json();
        const permits = await permitsRes.json();

        setStats({
          totalVehicles: Array.isArray(vehicles) ? vehicles.length : 0,
          activeViolations: Array.isArray(violations) ? violations.length : 0,
          activePermits: Array.isArray(permits) ? permits.length : 0,
        });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      label: t("parking.vehicles"),
      value: stats.totalVehicles,
      icon: Car,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      label: t("parking.violations"),
      value: stats.activeViolations,
      icon: AlertTriangle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
    {
      label: t("parking.permits"),
      value: stats.activePermits,
      icon: ShieldCheck,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
  ];

  const sections = [
    {
      href: "/dashboard/parking/vehicles",
      label: t("parking.vehicles"),
      description: "Manage registered vehicles across properties",
      icon: Car,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      href: "/dashboard/parking/violations",
      label: t("parking.violations"),
      description: "Review and manage parking violations",
      icon: AlertTriangle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
    {
      href: "/dashboard/parking/permits",
      label: t("parking.permits"),
      description: "Issue and manage parking permits",
      icon: ShieldCheck,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {t("parking.title")}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage vehicles, violations, and permits across your properties
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`p-2.5 rounded-lg ${stat.iconBg}`}
                >
                  <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
                <div>
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-slate-300" />
                  ) : (
                    <p className="text-2xl font-bold text-slate-800">
                      {stat.value}
                    </p>
                  )}
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Section Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={section.href}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md hover:border-slate-300 transition-all group"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`p-2.5 rounded-lg ${section.iconBg}`}
                >
                  <Icon className={`w-5 h-5 ${section.iconColor}`} />
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mt-4">
                {section.label}
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                {section.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
