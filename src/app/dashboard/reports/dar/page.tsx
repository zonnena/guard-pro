"use client";

import { useState, useCallback } from "react";
import { useTranslation } from "@/components/DirectionProvider";
import ReportFilters from "@/components/reports/ReportFilters";
import DarPreview from "@/components/reports/DarPreview";
import type { DarData } from "@/lib/reports/pdf-utils";
import {
  Download,
  Mail,
  X,
  Loader2,
  FileText,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

export default function DarPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<DarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<{
    propertyId: string;
    date: string;
  } | null>(null);

  const handleFilterChange = useCallback(
    async (filters: { propertyId: string; date: string }) => {
      setCurrentFilters(filters);
      setLoading(true);
      setData(null);
      try {
        const res = await fetch(
          `/api/reports/dar?propertyId=${encodeURIComponent(filters.propertyId)}&date=${encodeURIComponent(filters.date)}`
        );
        if (!res.ok) throw new Error("Failed to fetch DAR data");
        const json = await res.json();
        setData(json);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleDownloadPdf = () => {
    if (!currentFilters) return;
    const url = `/api/reports/dar/pdf?propertyId=${encodeURIComponent(currentFilters.propertyId)}&date=${encodeURIComponent(currentFilters.date)}`;
    window.open(url, "_blank");
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentFilters || !emailAddress) return;

    setEmailSending(true);
    setEmailError("");
    setEmailSuccess(false);

    try {
      const res = await fetch("/api/reports/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "dar",
          propertyId: currentFilters.propertyId,
          date: currentFilters.date,
          email: emailAddress,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to send email");
      }

      setEmailSuccess(true);
      setTimeout(() => {
        setEmailModalOpen(false);
        setEmailSuccess(false);
        setEmailAddress("");
      }, 2000);
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/reports"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {t("reports.dar")}
            </h1>
            <p className="text-sm text-slate-500">
              Daily activity summary with shifts, scans, and incidents.
            </p>
          </div>
        </div>

        {data && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              {t("reports.download")}
            </button>
            <button
              onClick={() => setEmailModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Mail className="w-4 h-4" />
              {t("reports.email")}
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <ReportFilters onFilterChange={handleFilterChange} />

      {/* Preview */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <DarPreview data={data} loading={loading} />
      </div>

      {/* Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-slate-900">
                  Email Report
                </h3>
              </div>
              <button
                onClick={() => {
                  setEmailModalOpen(false);
                  setEmailError("");
                  setEmailSuccess(false);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {emailSuccess ? (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                Report sent successfully!
              </div>
            ) : (
              <form onSubmit={handleSendEmail} className="space-y-4">
                {emailError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {emailError}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t("common.email")}
                  </label>
                  <input
                    type="email"
                    required
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="recipient@example.com"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmailModalOpen(false);
                      setEmailError("");
                    }}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={emailSending}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {emailSending && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    {emailSending ? "Sending..." : "Send"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
