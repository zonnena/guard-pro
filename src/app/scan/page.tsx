"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  CheckCircle,
  Circle,
  Loader2,
  QrCode,
  ChevronDown,
  Clock,
  MapPin,
  Trophy,
  ScanLine,
  AlertCircle,
} from "lucide-react";

interface Tour {
  id: string;
  name: string;
  description: string | null;
  location: { id: string; name: string };
  _count: { checkpoints: number };
}

interface TourCheckpoint {
  id: string;
  sortOrder: number;
  required: boolean;
  checkpoint: {
    id: string;
    name: string;
    instructions: string | null;
    qrCode: string;
  };
}

interface TourDetail {
  id: string;
  name: string;
  description: string | null;
  location: { id: string; name: string };
  checkpoints: TourCheckpoint[];
}

interface ScannedCheckpoint {
  checkpointId: string;
  scannedAt: string;
}

export default function ScanPage() {
  const { data: session } = useSession();
  const [tours, setTours] = useState<Tour[]>([]);
  const [selectedTourId, setSelectedTourId] = useState<string>("");
  const [tourDetail, setTourDetail] = useState<TourDetail | null>(null);
  const [scannedCheckpoints, setScannedCheckpoints] = useState<
    ScannedCheckpoint[]
  >([]);
  const [scanningCheckpointId, setScanningCheckpointId] = useState<
    string | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch available tours
  useEffect(() => {
    async function fetchTours() {
      try {
        const res = await fetch("/api/tours");
        if (!res.ok) throw new Error("Failed to fetch tours");
        const data = await res.json();
        setTours(data.filter((t: Tour) => t._count.checkpoints > 0));
      } catch (err) {
        setError("Failed to load tours. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchTours();
  }, []);

  // Fetch tour details when selection changes
  const fetchTourDetail = useCallback(async (tourId: string) => {
    if (!tourId) {
      setTourDetail(null);
      return;
    }
    try {
      const res = await fetch(`/api/tours/${tourId}`);
      if (!res.ok) throw new Error("Failed to fetch tour details");
      const data = await res.json();
      setTourDetail(data);
      setScannedCheckpoints([]);
    } catch (err) {
      setError("Failed to load tour details.");
    }
  }, []);

  useEffect(() => {
    if (selectedTourId) {
      fetchTourDetail(selectedTourId);
    } else {
      setTourDetail(null);
    }
  }, [selectedTourId, fetchTourDetail]);

  const isScanned = (checkpointId: string) =>
    scannedCheckpoints.some((s) => s.checkpointId === checkpointId);

  const getScannedTime = (checkpointId: string) => {
    const scan = scannedCheckpoints.find(
      (s) => s.checkpointId === checkpointId
    );
    if (!scan) return null;
    return new Date(scan.scannedAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const scannedCount = scannedCheckpoints.length;
  const totalCount = tourDetail?.checkpoints.length || 0;
  const allScanned = totalCount > 0 && scannedCount === totalCount;
  const progressPercent =
    totalCount > 0 ? Math.round((scannedCount / totalCount) * 100) : 0;

  const handleScan = async (checkpointId: string) => {
    setScanningCheckpointId(checkpointId);

    // Simulate scanning delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session?.user?.id ?? "",
          tourId: selectedTourId,
          checkpointId,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Scan failed");
      }

      const scan = await res.json();

      setScannedCheckpoints((prev) => [
        ...prev,
        {
          checkpointId,
          scannedAt: scan.scannedAt || new Date().toISOString(),
        },
      ]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to record scan";
      setError(message);
    } finally {
      setScanningCheckpointId(null);
    }
  };

  // Find the next unscanned checkpoint index
  const nextUnscannedIndex = tourDetail?.checkpoints.findIndex(
    (tc) => !isScanned(tc.checkpoint.id)
  );

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 flex flex-col items-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
        <p className="mt-3 text-sm text-gray-500">Loading patrol data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-5">
      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700 flex-1">{error}</p>
          <button
            onClick={() => setError(null)}
            className="text-sm font-medium text-red-600 hover:text-red-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tour Selector */}
      <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Active Tour
        </label>
        <div className="relative">
          <select
            value={selectedTourId}
            onChange={(e) => setSelectedTourId(e.target.value)}
            className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-sm font-medium text-gray-900 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          >
            <option value="">-- Choose a tour --</option>
            {tours.map((tour) => (
              <option key={tour.id} value={tour.id}>
                {tour.name} ({tour.location.name}) - {tour._count.checkpoints}{" "}
                checkpoints
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* No Tour Selected State */}
      {!selectedTourId && (
        <div className="flex flex-col items-center py-12 text-center">
          <div className="rounded-full bg-gray-100 p-4 mb-4">
            <QrCode className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900">
            Select a tour to begin
          </h3>
          <p className="mt-1 text-sm text-gray-500 max-w-xs">
            Choose your assigned patrol tour from the dropdown above to see the
            checkpoint list.
          </p>
        </div>
      )}

      {/* Tour Progress */}
      {tourDetail && (
        <>
          {/* Completion Banner */}
          {allScanned && (
            <div className="rounded-xl bg-green-50 border-2 border-green-200 p-5 text-center">
              <div className="flex justify-center mb-3">
                <div className="rounded-full bg-green-100 p-3">
                  <Trophy className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <h3 className="text-lg font-bold text-green-800">
                Patrol Complete!
              </h3>
              <p className="mt-1 text-sm text-green-600">
                All {totalCount} checkpoints have been scanned successfully.
              </p>
              <div className="mt-3 flex justify-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-2xl">
                    {["🎉", "✅", "🏆", "✅", "🎉"][i]}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Progress Bar */}
          <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Progress
              </span>
              <span className="text-sm font-semibold text-gray-900">
                {scannedCount} of {totalCount} checkpoints scanned
              </span>
            </div>
            <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
              <MapPin className="h-3.5 w-3.5" />
              <span>{tourDetail.location.name}</span>
            </div>
          </div>

          {/* Checkpoint List */}
          <div className="space-y-3">
            {tourDetail.checkpoints.map((tc, index) => {
              const cpId = tc.checkpoint.id;
              const scanned = isScanned(cpId);
              const scanning = scanningCheckpointId === cpId;
              const isCurrent =
                !scanned && !scanning && index === nextUnscannedIndex;

              let borderColor = "border-gray-200";
              let bgColor = "bg-white";
              if (scanned) {
                borderColor = "border-green-200";
                bgColor = "bg-green-50/50";
              } else if (isCurrent) {
                borderColor = "border-blue-300";
                bgColor = "bg-blue-50/50";
              }

              return (
                <div
                  key={tc.id}
                  className={`rounded-xl shadow-sm border ${borderColor} ${bgColor} overflow-hidden transition-all duration-200`}
                >
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Status Icon */}
                      <div className="flex-shrink-0 mt-0.5">
                        {scanned ? (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          </div>
                        ) : isCurrent ? (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                            <ScanLine className="h-5 w-5 text-blue-600" />
                          </div>
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                            <Circle className="h-5 w-5 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-gray-400">
                            #{tc.sortOrder}
                          </span>
                          <h3 className="text-sm font-semibold text-gray-900 truncate">
                            {tc.checkpoint.name}
                          </h3>
                        </div>
                        {tc.checkpoint.instructions && (
                          <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                            {tc.checkpoint.instructions}
                          </p>
                        )}
                        {scanned && (
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-green-600">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Scanned at {getScannedTime(cpId)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Scan Button */}
                    {!scanned && (
                      <div className="mt-3">
                        <button
                          onClick={() => handleScan(cpId)}
                          disabled={scanning || scanningCheckpointId !== null}
                          className={`w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors min-h-[48px] ${
                            scanning
                              ? "bg-amber-100 text-amber-700 cursor-wait"
                              : isCurrent
                              ? "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-sm"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300"
                          } disabled:opacity-50`}
                        >
                          {scanning ? (
                            <>
                              <Loader2 className="h-5 w-5 animate-spin" />
                              Scanning...
                            </>
                          ) : (
                            <>
                              <QrCode className="h-5 w-5" />
                              Scan Checkpoint
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
