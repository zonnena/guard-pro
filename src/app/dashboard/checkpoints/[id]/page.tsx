import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Edit,
  MapPin,
  QrCode,
  FileText,
  Printer,
} from "lucide-react";
import PrintButton from "./print-button";

export const metadata = {
  title: "Checkpoint Details | GuardPro",
};

export default async function CheckpointDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const checkpoint = await prisma.checkpoint.findUnique({
    where: { id },
    include: {
      location: true,
    },
  });

  if (!checkpoint) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/checkpoints"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Checkpoints
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {checkpoint.name}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Checkpoint details and QR code
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PrintButton />
          <Link
            href={`/dashboard/checkpoints/${checkpoint.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Checkpoint Info Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">
                Checkpoint Information
              </h2>
            </div>
            <div className="px-6 py-5 space-y-5">
              {/* Name */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 flex-shrink-0">
                  <QrCode className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {checkpoint.name}
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 flex-shrink-0">
                  <MapPin className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Location</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {checkpoint.location?.name ?? "—"}
                  </p>
                  {checkpoint.location?.address && (
                    <p className="mt-0.5 text-sm text-gray-500">
                      {checkpoint.location.address}
                    </p>
                  )}
                </div>
              </div>

              {/* Instructions */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 flex-shrink-0">
                  <FileText className="h-4 w-4 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Instructions
                  </p>
                  <p className="mt-1 text-sm text-gray-900">
                    {checkpoint.instructions || "No instructions provided"}
                  </p>
                </div>
              </div>

              {/* QR Code String */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 flex-shrink-0">
                  <QrCode className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    QR Code Identifier
                  </p>
                  <code className="mt-1 inline-block rounded bg-gray-100 px-2.5 py-1 text-xs font-mono text-gray-700">
                    {checkpoint.qrCode}
                  </code>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 flex-shrink-0">
                  <div
                    className={`h-3 w-3 rounded-full ${
                      checkpoint.active ? "bg-green-500" : "bg-gray-400"
                    }`}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <p className="mt-1">
                    {checkpoint.active ? (
                      <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                        Inactive
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Coordinates */}
              {(checkpoint.latitude || checkpoint.longitude) && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 flex-shrink-0">
                    <MapPin className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Coordinates
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {checkpoint.latitude}, {checkpoint.longitude}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* QR Code Card */}
        <div className="lg:col-span-1">
          <div
            className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden print:shadow-none print:border-none"
            id="qr-print-area"
          >
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 print:bg-white">
              <h2 className="text-lg font-semibold text-gray-900">QR Code</h2>
            </div>
            <div className="px-6 py-6 flex flex-col items-center">
              <div className="rounded-lg border-2 border-dashed border-gray-200 p-4 bg-white">
                <img
                  src={"/api/checkpoints/" + checkpoint.id + "/qr"}
                  alt={`QR Code for ${checkpoint.name}`}
                  width={300}
                  height={300}
                  className="w-full h-auto"
                />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-900 text-center">
                {checkpoint.name}
              </p>
              <p className="mt-1 text-xs text-gray-500 text-center">
                {checkpoint.location?.name ?? ""}
              </p>
              <div className="mt-4 w-full">
                <PrintButton variant="full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
