import {
  MapPin,
  Route,
  AlertTriangle,
  ShieldCheck,
  Activity,
  BarChart3,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Inbox,
} from "lucide-react";
import TourCompletionChart from "@/components/analytics/TourCompletionChart";
import ScansPerHourChart from "@/components/analytics/ScansPerHourChart";
import IncidentTrendsChart from "@/components/analytics/IncidentTrendsChart";
import InsightsCard from "@/components/agent/InsightsCard";
import { prisma } from "@/lib/db";

function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return "just now";
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths} month${diffMonths !== 1 ? "s" : ""} ago`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

const avatarColors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-teal-500",
  "bg-indigo-500",
  "bg-rose-500",
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export default async function DashboardPage() {
  const [totalLocations, activeTours, openIncidents, guardsOnDuty, recentScans] =
    await Promise.all([
      prisma.location.count({ where: { active: true } }),
      prisma.tour.count({ where: { active: true } }),
      prisma.incident.count({
        where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
      }),
      prisma.user.count({ where: { role: "GUARD", active: true } }),
      prisma.scanLog.findMany({
        take: 10,
        orderBy: { scannedAt: "desc" },
        include: {
          user: { select: { name: true } },
          checkpoint: { select: { name: true } },
          tour: { select: { name: true } },
        },
      }),
    ]);

  const stats = [
    {
      title: "Total Locations",
      value: totalLocations.toString(),
      change: `${totalLocations} active location${totalLocations !== 1 ? "s" : ""}`,
      trend: "up" as const,
      icon: MapPin,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Active Tours",
      value: activeTours.toString(),
      change: `${activeTours} tour${activeTours !== 1 ? "s" : ""} configured`,
      trend: "up" as const,
      icon: Route,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "Incidents (Open)",
      value: openIncidents.toString(),
      change: `${openIncidents} require${openIncidents === 1 ? "s" : ""} attention`,
      trend: openIncidents > 0 ? ("down" as const) : ("up" as const),
      icon: AlertTriangle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
    {
      title: "Guards on Duty",
      value: guardsOnDuty.toString(),
      change: `${guardsOnDuty} active guard${guardsOnDuty !== 1 ? "s" : ""}`,
      trend: "up" as const,
      icon: ShieldCheck,
      iconBg: "bg-yellow-50",
      iconColor: "text-yellow-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Overview of your guard tour operations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`p-2.5 rounded-lg ${stat.iconBg}`}
                >
                  <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-full ${
                    stat.trend === "up"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {stat.trend === "up" ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {stat.trend === "up" ? "Up" : "Alert"}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold text-slate-800">
                  {stat.value}
                </p>
                <p className="text-sm text-slate-500 mt-1">{stat.title}</p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-400">{stat.change}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Security Briefing */}
      <InsightsCard />

      {/* Bottom Grid: Recent Activity + Tour Completion Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800">Recent Activity</h3>
            </div>
            <button className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
              View All
            </button>
          </div>
          {recentScans.length === 0 ? (
            <div className="p-8 flex flex-col items-center justify-center text-center min-h-[260px]">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <Inbox className="w-7 h-7 text-slate-300" />
              </div>
              <p className="text-sm font-medium text-slate-500">
                No recent activity
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px]">
                Activity from tours, incidents, and guard check-ins will appear
                here as they happen.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto">
              {recentScans.map((scan) => {
                const initials = getInitials(scan.user.name);
                const colorClass = getAvatarColor(scan.user.name);
                return (
                  <div
                    key={scan.id}
                    className="px-5 py-3.5 flex items-start gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <div
                      className={`w-9 h-9 rounded-full ${colorClass} flex items-center justify-center flex-shrink-0`}
                    >
                      <span className="text-xs font-semibold text-white">
                        {initials}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-800">
                        <span className="font-medium">{scan.user.name}</span>
                        {" scanned "}
                        <span className="font-medium">
                          {scan.checkpoint.name}
                        </span>
                        {scan.tour && (
                          <>
                            {" on "}
                            <span className="font-medium text-blue-600">
                              {scan.tour.name}
                            </span>
                          </>
                        )}
                      </p>
                      {scan.notes && (
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {scan.notes}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        {getRelativeTime(new Date(scan.scannedAt))}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Tour Completion Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800">
                Tour Completion Rate
              </h3>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              Last 7 days
            </div>
          </div>
          <div className="p-4">
            <TourCompletionChart />
          </div>
        </div>
      </div>

      {/* Charts Row: Scans/Hour + Incident Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800">Scans Per Hour</h3>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              Last 24 hours
            </div>
          </div>
          <div className="p-4">
            <ScansPerHourChart />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800">Incident Trends</h3>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              Last 7 days
            </div>
          </div>
          <div className="p-4">
            <IncidentTrendsChart />
          </div>
        </div>
      </div>

      {/* Quick Info Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-4">
          <div className="p-2 rounded-lg bg-green-50">
            <ShieldCheck className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">
              System Status
            </p>
            <p className="text-xs text-green-600 font-medium">
              Operational
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-4">
          <div className="p-2 rounded-lg bg-yellow-50">
            <Clock className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">Active Tours</p>
            <p className="text-xs text-slate-500">
              {activeTours} tour{activeTours !== 1 ? "s" : ""} active
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-4">
          <div className="p-2 rounded-lg bg-red-50">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">
              Unresolved Alerts
            </p>
            <p
              className={`text-xs font-medium ${
                openIncidents > 0 ? "text-red-600" : "text-green-600"
              }`}
            >
              {openIncidents > 0
                ? `${openIncidents} require${openIncidents === 1 ? "s" : ""} attention`
                : "No unresolved alerts"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
