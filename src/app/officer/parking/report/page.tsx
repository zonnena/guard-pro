"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "@/components/DirectionProvider";
import ParkingViolationForm from "@/components/forms/ParkingViolationForm";
import {
  ArrowLeft,
  AlertTriangle,
  Loader2,
  CheckCircle,
  ShieldAlert,
} from "lucide-react";

interface ShiftData {
  id: string;
  property: { id: string; name: string };
}

export default function OfficerParkingReportPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const router = useRouter();
  const userId = session?.user?.id;

  const [activeShift, setActiveShift] = useState<ShiftData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const fetchShift = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/shifts?userId=${userId}`);
      const data = await res.json();
      setActiveShift(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchShift();
  }, [fetchShift]);

  const handleSuccess = () => {
    setSubmitted(true);
    setTimeout(() => {
      router.push("/officer/parking");
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/officer/parking"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          <h1 className="text-xl font-bold text-slate-800">
            {t("parking.reportViolation")}
          </h1>
        </div>
      </div>

      {/* Success banner */}
      {submitted && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700">
          <CheckCircle className="w-5 h-5" />
          <span className="text-sm font-medium">
            Violation reported successfully!
          </span>
        </div>
      )}

      {/* No shift warning */}
      {!activeShift ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <p className="font-medium text-amber-800 mb-1">
            Start a shift to report violations
          </p>
          <p className="text-sm text-amber-600">
            You must have an active shift before you can report parking
            violations.
          </p>
          <Link
            href="/officer"
            className="inline-block mt-4 px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
          >
            Go to Shift Start
          </Link>
        </div>
      ) : (
        <ParkingViolationForm
          propertyId={activeShift.property.id}
          reportedBy={userId!}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
