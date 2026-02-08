"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import Link from "next/link";
import {
  MapPin,
  Navigation,
  Loader2,
  CheckCircle,
  Scan,
  AlertTriangle,
} from "lucide-react";

interface PropertyItem {
  id: string;
  name: string;
  address: string;
}

interface ActiveShift {
  id: string;
  property: { id: string; name: string; address: string };
  startedAt: string;
}

export default function OfficerHomePage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [arriving, setArriving] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "acquiring" | "done">("idle");
  const [activeShift, setActiveShift] = useState<ActiveShift | null>(null);
  const [checkingShift, setCheckingShift] = useState(true);

  // Check for active shift on load
  const checkActiveShift = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/shifts?userId=${userId}`);
      const shift = await res.json();
      if (shift?.id) {
        setActiveShift(shift);
      }
    } catch {
      // ignore
    } finally {
      setCheckingShift(false);
    }
  }, [userId]);

  useEffect(() => {
    checkActiveShift();
  }, [checkActiveShift]);

  useEffect(() => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((data) => setProperties(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleArrive = () => {
    if (!selectedProperty || !userId) return;
    setArriving(true);
    setGpsStatus("acquiring");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setGpsStatus("done");
        const res = await fetch("/api/shifts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            propertyId: selectedProperty,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        });
        const shift = await res.json();
        setArriving(false);
        setGpsStatus("idle");
        if (shift?.id) {
          setActiveShift(shift);
        }
      },
      async () => {
        setGpsStatus("done");
        const res = await fetch("/api/shifts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            propertyId: selectedProperty,
          }),
        });
        const shift = await res.json();
        setArriving(false);
        setGpsStatus("idle");
        if (shift?.id) {
          setActiveShift(shift);
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Show loading while checking shift status
  if (checkingShift) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  // Active shift view — quick nav to patrol/report
  if (activeShift) {
    return (
      <div className="p-4 max-w-lg mx-auto">
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h1 className="text-lg font-bold text-green-800">
              {t("officer.shiftActive")}
            </h1>
          </div>
          <p className="text-green-700 font-medium">
            {activeShift.property.name}
          </p>
          <p className="text-sm text-green-600">
            {activeShift.property.address}
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/officer/patrol"
            className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 hover:border-blue-300 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Scan className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">{t("officer.patrol")}</p>
              <p className="text-sm text-slate-500">{t("officer.scanCheckpoint")}</p>
            </div>
          </Link>

          <Link
            href="/officer/report"
            className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 hover:border-amber-300 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">{t("officer.report")}</p>
              <p className="text-sm text-slate-500">{t("incidents.new")}</p>
            </div>
          </Link>
        </div>
      </div>
    );
  }

  // No active shift — property selection + arrive
  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-1">
        {t("officer.startShift")}
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        {t("officer.selectProperty")}
      </p>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((prop) => (
            <button
              key={prop.id}
              onClick={() => setSelectedProperty(prop.id)}
              className={`w-full text-start p-4 rounded-xl border-2 transition-colors ${
                selectedProperty === prop.id
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <MapPin
                  className={`w-5 h-5 ${
                    selectedProperty === prop.id
                      ? "text-blue-600"
                      : "text-slate-400"
                  }`}
                />
                <div>
                  <p className="font-medium text-slate-800">{prop.name}</p>
                  <p className="text-sm text-slate-500">{prop.address}</p>
                </div>
              </div>
            </button>
          ))}

          {properties.length === 0 && (
            <p className="text-center py-12 text-slate-400">
              No properties available
            </p>
          )}
        </div>
      )}

      {selectedProperty && (
        <button
          onClick={handleArrive}
          disabled={arriving}
          className="w-full mt-6 py-4 bg-green-600 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {arriving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {gpsStatus === "acquiring" ? t("officer.gpsAcquiring") : t("officer.arrive")}
            </>
          ) : (
            <>
              <Navigation className="w-5 h-5" />
              {t("officer.arrive")}
            </>
          )}
        </button>
      )}
    </div>
  );
}
