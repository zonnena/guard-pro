"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {
  LayoutDashboard,
  Building2,
  MapPin,
  CheckCircle,
  Route,
  AlertTriangle,
  ClipboardList,
  ClipboardCheck,
  Users,
  Menu,
  X,
  Shield,
  ChevronRight,
  ChevronLeft,
  Bell,
  LogOut,
  Activity,
  FileText,
  Car,
  Sparkles,
} from "lucide-react";
import { canAccess, type Role } from "@/lib/roles";
import type { TranslationKey } from "@/lib/i18n/types";

const navLinks: {
  href: string;
  labelKey: TranslationKey;
  icon: typeof LayoutDashboard;
}[] = [
  { href: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { href: "/dashboard/companies", labelKey: "nav.companies", icon: Building2 },
  { href: "/dashboard/properties", labelKey: "nav.properties", icon: MapPin },
  { href: "/dashboard/checkpoints", labelKey: "nav.checkpoints", icon: CheckCircle },
  { href: "/dashboard/tours", labelKey: "nav.tours", icon: Route },
  { href: "/dashboard/incidents", labelKey: "nav.incidents", icon: AlertTriangle },
  { href: "/dashboard/tasks", labelKey: "nav.tasks", icon: ClipboardList },
  { href: "/dashboard/scan-history", labelKey: "nav.scanHistory", icon: ClipboardCheck },
  { href: "/dashboard/monitor", labelKey: "nav.monitor", icon: Activity },
  { href: "/dashboard/reports", labelKey: "nav.reports", icon: FileText },
  { href: "/dashboard/parking", labelKey: "nav.parking", icon: Car },
  { href: "/dashboard/guards", labelKey: "nav.guards", icon: Users },
  { href: "/dashboard/agent", labelKey: "nav.agent", icon: Sparkles },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session } = useSession();
  const { t, dir } = useTranslation();
  const isRtl = dir === "rtl";

  const user = session?.user;
  const userRole = ((user as { role?: string })?.role || "GUARD") as Role;
  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const handleSignOut = () => {
    signOut({ callbackUrl: "/login" });
  };

  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-700/50">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">
          {t("common.appName")}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navLinks
          .filter((link) => canAccess(userRole, link.href))
          .map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-150
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }
                `}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 ${
                    active
                      ? "text-white"
                      : "text-slate-400 group-hover:text-white"
                  }`}
                />
                {t(link.labelKey)}
                {active && (
                  <Chevron className="w-4 h-4 ms-auto text-blue-200" />
                )}
              </Link>
            );
          })}
      </nav>

      {/* Sidebar Footer */}
      <div className="px-4 py-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center">
            <span className="text-xs font-semibold text-slate-200">
              {userInitials}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">
              {userName}
            </p>
            <p className="text-xs text-slate-400 truncate">{userEmail}</p>
          </div>
          <button
            onClick={handleSignOut}
            title={t("auth.signOut")}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Mobile */}
      <aside
        className={`
          fixed inset-y-0 start-0 z-50 w-64 bg-slate-900 flex flex-col
          transform transition-transform duration-200 ease-in-out lg:hidden
          ${sidebarOpen ? "translate-x-0" : isRtl ? "translate-x-full" : "-translate-x-full"}
        `}
      >
        {/* Close button for mobile */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 end-3 p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
        >
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 start-0 bg-slate-900">
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ps-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-6 bg-white border-b border-slate-200 shadow-sm">
          {/* Left side: hamburger + welcome */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ms-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                {t("dashboard.welcome")}, {userName.split(" ")[0]}
              </h2>
              <p className="text-sm text-slate-500 hidden sm:block">
                {t("dashboard.subtitle")}
              </p>
            </div>
          </div>

          {/* Right side: language + notifications + avatar */}
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button className="relative p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 end-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="hidden sm:block h-6 w-px bg-slate-200" />
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center cursor-pointer ring-2 ring-white shadow-sm">
                <span className="text-sm font-semibold text-white">
                  {userInitials.charAt(0)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
