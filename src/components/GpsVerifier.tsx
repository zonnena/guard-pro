"use client";

import { CheckCircle, XCircle, Loader2 } from "lucide-react";

interface GpsVerifierProps {
  status: "idle" | "checking" | "verified" | "failed";
  distance?: number;
}

export default function GpsVerifier({ status, distance }: GpsVerifierProps) {
  if (status === "idle") return null;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
        status === "checking"
          ? "bg-blue-50 text-blue-700"
          : status === "verified"
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      {status === "checking" && (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Verifying GPS...
        </>
      )}
      {status === "verified" && (
        <>
          <CheckCircle className="w-4 h-4" />
          GPS Verified {distance != null && `(${Math.round(distance)}m)`}
        </>
      )}
      {status === "failed" && (
        <>
          <XCircle className="w-4 h-4" />
          GPS Not Verified {distance != null && `(${Math.round(distance)}m away)`}
        </>
      )}
    </div>
  );
}
