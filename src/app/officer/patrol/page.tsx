"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import GpsVerifier from "@/components/GpsVerifier";
import {
  Camera,
  CheckCircle,
  Loader2,
  AlertCircle,
  Keyboard,
} from "lucide-react";

interface CheckpointItem {
  id: string;
  name: string;
  qrCode: string;
  instructions: string | null;
  scanType: string;
}

interface ScanResult {
  isVerified: boolean;
  checkpoint: { name: string };
}

const QR_READER_ID = "qr-reader-patrol";

export default function PatrolPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;
  const [checkpoints, setCheckpoints] = useState<CheckpointItem[]>([]);
  const [scannedIds, setScannedIds] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);
  const [scannerReady, setScannerReady] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [qrInput, setQrInput] = useState("");
  const [gpsStatus, setGpsStatus] = useState<
    "idle" | "checking" | "verified" | "failed"
  >("idle");
  const [lastScan, setLastScan] = useState<ScanResult | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [activeShift, setActiveShift] = useState<{
    id: string;
    property: { id: string };
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  const processingRef = useRef(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerObjRef = useRef<any>(null);

  const fetchData = useCallback(async () => {
    if (!userId) return;
    try {
      const shiftRes = await fetch(`/api/shifts?userId=${userId}`);
      const shift = await shiftRes.json();
      if (!shift) return;
      setActiveShift(shift);

      const cpRes = await fetch(
        `/api/checkpoints?propertyId=${shift.property.id}`
      );
      const cps = await cpRes.json();
      setCheckpoints(Array.isArray(cps) ? cps : []);
    } catch {
      // ignore
    }
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const submitScan = useCallback(
    async (qrCode: string) => {
      if (!userId || scanning || processingRef.current) return;

      const cp = checkpoints.find(
        (c) => c.qrCode === qrCode.trim() || c.id === qrCode.trim()
      );
      if (!cp) {
        setStatusMsg("Unknown QR code: " + qrCode.substring(0, 20));
        setTimeout(() => setStatusMsg(""), 3000);
        return;
      }

      if (scannedIds.has(cp.id)) {
        setStatusMsg("Already scanned: " + cp.name);
        setTimeout(() => setStatusMsg(""), 3000);
        return;
      }

      processingRef.current = true;
      setScanning(true);
      setGpsStatus("checking");
      setLastScan(null);
      setAcknowledged(false);
      setStatusMsg("Scanning " + cp.name + "...");

      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(200);

      // Pause the scanner
      try {
        scannerObjRef.current?.pause(true);
      } catch {
        // ignore
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch("/api/scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId,
                checkpointId: cp.id,
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                shiftId: activeShift?.id,
              }),
            });
            const data = await res.json();
            setLastScan(data);
            setGpsStatus(data.isVerified ? "verified" : "failed");
            setScannedIds((prev) => new Set(prev).add(cp.id));
          } catch {
            setStatusMsg("Failed to submit scan");
            setGpsStatus("failed");
          }
          setScanning(false);
          setStatusMsg("");
          setQrInput("");
          processingRef.current = false;
          // Resume scanner
          try {
            scannerObjRef.current?.resume();
          } catch {
            // ignore
          }
        },
        async () => {
          try {
            const res = await fetch("/api/scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId,
                checkpointId: cp.id,
                shiftId: activeShift?.id,
              }),
            });
            const data = await res.json();
            setLastScan(data);
            setGpsStatus("failed");
            setScannedIds((prev) => new Set(prev).add(cp.id));
          } catch {
            setStatusMsg("Failed to submit scan");
            setGpsStatus("failed");
          }
          setScanning(false);
          setStatusMsg("");
          setQrInput("");
          processingRef.current = false;
          // Resume scanner
          try {
            scannerObjRef.current?.resume();
          } catch {
            // ignore
          }
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    },
    [userId, scanning, checkpoints, scannedIds, activeShift]
  );

  // Keep submitScan ref in sync so the scanner callback always uses the latest
  const submitScanRef = useRef(submitScan);
  useEffect(() => {
    submitScanRef.current = submitScan;
  }, [submitScan]);

  // Initialize Html5QrcodeScanner — it manages its own UI (start/stop buttons, camera selection)
  useEffect(() => {
    if (!activeShift) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let scanner: any = null;

    const init = async () => {
      const { Html5QrcodeScanner } = await import("html5-qrcode");
      scanner = new Html5QrcodeScanner(
        QR_READER_ID,
        {
          fps: 10,
          qrbox: { width: 200, height: 200 },
          rememberLastUsedCamera: true,
          showTorchButtonIfSupported: true,
        },
        /* verbose= */ false
      );
      scannerObjRef.current = scanner;

      scanner.render(
        (decodedText: string) => {
          console.log("[QR] Decoded:", decodedText);
          if (!processingRef.current) {
            submitScanRef.current(decodedText);
          }
        },
        (_errorMessage: string) => {
          // fires every frame with no QR — ignore
        }
      );
      setScannerReady(true);
    };

    init();

    return () => {
      if (scanner) {
        scanner.clear().catch(() => {});
      }
      scannerObjRef.current = null;
      setScannerReady(false);
    };
  }, [activeShift]);

  if (!activeShift) {
    return (
      <div className="p-4 max-w-lg mx-auto text-center py-20">
        <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-500 font-medium">{t("officer.noActiveShift")}</p>
        <p className="text-sm text-slate-400 mt-1">
          {t("officer.startShiftFirst")}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-4">
        {t("officer.patrol")}
      </h1>

      {/* QR Scanner — Html5QrcodeScanner renders its own complete UI here */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-4">
        <div id={QR_READER_ID} className="w-full" />
        {!scannerReady && (
          <div className="flex items-center justify-center gap-2 py-6 text-slate-400">
            <Camera className="w-6 h-6" />
            <span>Loading scanner...</span>
          </div>
        )}
      </div>

      {/* Manual code entry toggle */}
      <button
        onClick={() => setManualMode(!manualMode)}
        className="w-full flex items-center justify-center gap-2 py-3 text-slate-400 text-sm mb-4 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
      >
        <Keyboard className="w-4 h-4" />
        Enter code manually
      </button>

      {/* Manual code entry */}
      {manualMode && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Enter QR code..."
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              onKeyDown={(e) => {
                if (e.key === "Enter" && qrInput.trim()) submitScan(qrInput);
              }}
            />
            <button
              onClick={() => qrInput.trim() && submitScan(qrInput)}
              disabled={scanning || !qrInput.trim()}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {scanning ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <CheckCircle className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Status Messages */}
      {statusMsg && (
        <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm">
          {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertCircle className="w-4 h-4" />}
          {statusMsg}
        </div>
      )}

      {/* GPS Verification Result */}
      <GpsVerifier status={gpsStatus} />

      {/* Instructions Acknowledgment */}
      {lastScan && !acknowledged && (
        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-amber-800 mb-1">
                {lastScan.checkpoint.name}
              </p>
              <p className="text-sm text-amber-700 mb-3">
                {checkpoints.find(
                  (c) => c.name === lastScan.checkpoint.name
                )?.instructions || "No special instructions"}
              </p>
              <button
                onClick={() => setAcknowledged(true)}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkpoint List */}
      <div className="mt-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase mb-3">
          Checkpoints ({scannedIds.size}/{checkpoints.length})
        </h2>
        <div className="space-y-2">
          {checkpoints.map((cp) => {
            const scanned = scannedIds.has(cp.id);
            return (
              <div
                key={cp.id}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  scanned
                    ? "bg-green-50 border-green-200"
                    : "bg-white border-slate-200"
                }`}
              >
                <CheckCircle
                  className={`w-5 h-5 ${
                    scanned ? "text-green-500" : "text-slate-300"
                  }`}
                />
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      scanned ? "text-green-800" : "text-slate-800"
                    }`}
                  >
                    {cp.name}
                  </p>
                </div>
              </div>
            );
          })}
          {checkpoints.length === 0 && (
            <p className="text-center py-6 text-slate-400 text-sm">
              No checkpoints for this property
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
