"use client";

import { useTranslation } from "@/components/DirectionProvider";
import Link from "next/link";
import { FileText, Clock, AlertTriangle, ChevronRight } from "lucide-react";
import type { TranslationKey } from "@/lib/i18n/types";

interface ReportCard {
  titleKey: TranslationKey;
  description: string;
  href: string;
  icon: typeof FileText;
  iconBg: string;
  iconColor: string;
}

const reportCards: ReportCard[] = [
  {
    titleKey: "reports.dar",
    description:
      "View daily activity reports including shifts, scans, and incidents for any property and date.",
    href: "/dashboard/reports/dar",
    icon: FileText,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    titleKey: "reports.checkpointTimeline",
    description:
      "Visualize checkpoint scan activity on a 24-hour timeline with coverage gaps highlighted.",
    href: "/dashboard/reports/checkpoint-timeline",
    icon: Clock,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    titleKey: "reports.propertyDamage",
    description:
      "Create and review property damage reports with photos, witness info, and action tracking.",
    href: "/dashboard/reports/property-damage",
    icon: AlertTriangle,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

export default function ReportsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {t("reports.title")}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Generate, view, and share reports for your properties.
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-200"
            >
              <div
                className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${card.iconBg} mb-4`}
              >
                <Icon className={`w-6 h-6 ${card.iconColor}`} />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                {t(card.titleKey)}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-4">
                {card.description}
              </p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 group-hover:gap-2 transition-all">
                {t("reports.generate")}
                <ChevronRight className="w-4 h-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
