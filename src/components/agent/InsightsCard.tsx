"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

interface Insight {
  type: string;
  severity: string;
  message: string;
}

interface InsightsData {
  timestamp: string;
  stats: {
    openIncidents: number;
    criticalIncidents: number;
    staleCritical: number;
    activeShifts: number;
    scans24h: number;
    abandonedShifts: number;
    pendingTasks: number;
    urgentTasks: number;
    coveragePct: number;
  };
  insights: Insight[];
}

const severityIcon: Record<string, typeof AlertTriangle> = {
  CRITICAL: ShieldAlert,
  HIGH: AlertTriangle,
  MEDIUM: AlertTriangle,
  LOW: CheckCircle,
};

const severityColor: Record<string, string> = {
  CRITICAL: "text-red-600 bg-red-50",
  HIGH: "text-amber-600 bg-amber-50",
  MEDIUM: "text-yellow-600 bg-yellow-50",
  LOW: "text-green-600 bg-green-50",
};

export default function InsightsCard() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/agent/insights");
      if (res.ok) setData(await res.json());
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
    // Refresh every 5 minutes
    const interval = setInterval(fetchInsights, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-gradient-to-br from-violet-500 to-blue-600">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <h3 className="font-semibold text-slate-800 text-sm">AI Security Briefing</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchInsights}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/dashboard/agent"
            className="text-xs font-medium text-violet-600 hover:text-violet-700 flex items-center gap-0.5"
          >
            Ask AI
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      <div className="p-4">
        {loading && !data ? (
          <div className="flex items-center justify-center py-6">
            <RefreshCw className="w-5 h-5 animate-spin text-slate-300" />
          </div>
        ) : data ? (
          <div className="space-y-3">
            {/* Quick stats row */}
            <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-100">
              <div className="text-center">
                <p className="text-lg font-bold text-slate-800">{data.stats.coveragePct}%</p>
                <p className="text-[10px] text-slate-400">Patrol Coverage</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-slate-800">{data.stats.scans24h}</p>
                <p className="text-[10px] text-slate-400">Scans (24h)</p>
              </div>
              <div className="text-center">
                <p className={`text-lg font-bold ${data.stats.criticalIncidents > 0 ? "text-red-600" : "text-slate-800"}`}>
                  {data.stats.criticalIncidents}
                </p>
                <p className="text-[10px] text-slate-400">Critical Issues</p>
              </div>
            </div>

            {/* Insights list */}
            <div className="space-y-2">
              {data.insights.map((insight, i) => {
                const Icon = severityIcon[insight.severity] || CheckCircle;
                const colorClass = severityColor[insight.severity] || "text-slate-600 bg-slate-50";
                const [textColor, bgColor] = colorClass.split(" ");
                return (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 px-3 py-2 rounded-lg ${bgColor}`}
                  >
                    <Icon className={`w-4 h-4 ${textColor} flex-shrink-0 mt-0.5`} />
                    <p className={`text-xs ${textColor} leading-relaxed`}>{insight.message}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">Failed to load insights</p>
        )}
      </div>
    </div>
  );
}
