import { Shield } from "lucide-react";

export const metadata = {
  title: "Guard Patrol | GuardPro",
};

export default function ScanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex items-center gap-3 h-14 px-4 bg-slate-900 shadow-md">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="text-lg font-bold text-white tracking-tight">
          GuardPro
        </span>
        <span className="text-sm text-slate-400 ml-1">Guard Patrol</span>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
