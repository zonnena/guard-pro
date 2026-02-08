"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const CircleMarker = dynamic(
  () => import("react-leaflet").then((m) => m.CircleMarker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((m) => m.Popup),
  { ssr: false }
);

interface OfficerPosition {
  userId: string;
  userName: string;
  propertyName: string;
  lat: number | null;
  lng: number | null;
}

export default function GpsMap() {
  const [positions, setPositions] = useState<OfficerPosition[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchPositions = async () => {
      try {
        const res = await fetch("/api/officers/positions");
        const data = await res.json();
        setPositions(Array.isArray(data) ? data : []);
      } catch {
        // ignore
      }
    };
    fetchPositions();
    const interval = setInterval(fetchPositions, 15000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) return <div className="h-64 bg-slate-100 rounded-lg animate-pulse" />;

  const validPositions = positions.filter((p) => p.lat != null && p.lng != null);
  const center =
    validPositions.length > 0
      ? [validPositions[0].lat!, validPositions[0].lng!]
      : [40.7128, -74.006];

  return (
    <div className="h-64 rounded-lg overflow-hidden border border-slate-200">
      <MapContainer
        center={center as [number, number]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {validPositions.map((pos) => (
          <CircleMarker
            key={pos.userId}
            center={[pos.lat!, pos.lng!]}
            radius={8}
            pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 0.8 }}
          >
            <Popup>
              <strong>{pos.userName}</strong>
              <br />
              {pos.propertyName}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
