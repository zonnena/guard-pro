"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";

// Fix Leaflet default marker icon issue (missing images in bundled environments)
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
  /** Center the map on this location without placing a marker (e.g. property center) */
  focusLat?: number | null;
  focusLng?: number | null;
}

function ClickHandler({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function FlyToPosition({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], Math.max(map.getZoom(), 16));
  }, [map, lat, lng]);
  return null;
}

export default function MapPicker({ latitude, longitude, onChange, focusLat, focusLng }: MapPickerProps) {
  const hasCoords = latitude != null && longitude != null;
  const hasFocus = focusLat != null && focusLng != null;
  const center: [number, number] = hasCoords
    ? [latitude, longitude]
    : hasFocus
      ? [focusLat, focusLng]
      : [20, 0];
  const zoom = hasCoords || hasFocus ? 16 : 2;

  return (
    <div className="h-64 rounded-lg border border-gray-300 overflow-hidden">
      <MapContainer center={center} zoom={zoom} className="h-full w-full" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        {hasCoords && (
          <>
            <Marker position={[latitude, longitude]} />
            <FlyToPosition lat={latitude} lng={longitude} />
          </>
        )}
        {!hasCoords && hasFocus && (
          <FlyToPosition lat={focusLat} lng={focusLng} />
        )}
      </MapContainer>
    </div>
  );
}
