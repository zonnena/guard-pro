import Link from "next/link";
import {
  Shield,
  ArrowRight,
  MapPin,
  Route,
  AlertTriangle,
  CheckCircle,
  Lock,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <nav className="w-full px-6 py-4 flex items-center justify-between bg-white border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">
            GuardPro
          </span>
        </div>
        <Link
          href="/dashboard"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          Sign In
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6">
        <div className="max-w-3xl w-full text-center py-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 mb-8">
            <Lock className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-xs font-medium text-blue-700">
              Secure Guard Tour Management
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-tight">
            Manage guard tours{" "}
            <span className="text-blue-600">with confidence</span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
            Streamline patrol routes, track checkpoints in real time, and ensure
            complete security coverage across all your locations.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 hover:bg-blue-700 transition-all hover:shadow-xl hover:shadow-blue-600/30"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-700 font-semibold text-sm border border-slate-200 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              Sign In
            </Link>
          </div>

          {/* Feature highlights */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: MapPin,
                title: "Location Tracking",
                desc: "Monitor all sites from a single dashboard",
                color: "blue",
              },
              {
                icon: Route,
                title: "Tour Management",
                desc: "Create and assign patrol routes easily",
                color: "green",
              },
              {
                icon: AlertTriangle,
                title: "Incident Reports",
                desc: "Log and resolve incidents in real time",
                color: "red",
              },
              {
                icon: CheckCircle,
                title: "Checkpoint Verification",
                desc: "Verify guard presence at every point",
                color: "yellow",
              },
            ].map((feature) => {
              const Icon = feature.icon;
              const bgMap: Record<string, string> = {
                blue: "bg-blue-50",
                green: "bg-green-50",
                red: "bg-red-50",
                yellow: "bg-yellow-50",
              };
              const textMap: Record<string, string> = {
                blue: "text-blue-600",
                green: "text-green-600",
                red: "text-red-600",
                yellow: "text-yellow-600",
              };
              return (
                <div
                  key={feature.title}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 text-left hover:shadow-md transition-shadow"
                >
                  <div
                    className={`inline-flex p-2 rounded-lg ${bgMap[feature.color]}`}
                  >
                    <Icon
                      className={`w-5 h-5 ${textMap[feature.color]}`}
                    />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-800">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center border-t border-slate-200 bg-white">
        <p className="text-xs text-slate-400">
          &copy; 2026 GuardPro. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
