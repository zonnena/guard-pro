"use client";

import { Printer } from "lucide-react";

export default function PrintButton({
  variant = "default",
}: {
  variant?: "default" | "full";
}) {
  if (variant === "full") {
    return (
      <button
        onClick={() => window.print()}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors print:hidden"
      >
        <Printer className="h-4 w-4" />
        Print QR Code
      </button>
    );
  }

  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors print:hidden"
    >
      <Printer className="h-4 w-4" />
      Print QR Code
    </button>
  );
}
