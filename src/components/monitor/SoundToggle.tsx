"use client";

import { Volume2, VolumeX } from "lucide-react";

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export default function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-full p-2 hover:bg-gray-100 transition-colors"
      title={enabled ? "Sound alerts enabled" : "Sound alerts disabled"}
      aria-label={enabled ? "Sound alerts enabled" : "Sound alerts disabled"}
    >
      {enabled ? (
        <Volume2 className="h-5 w-5 text-slate-700" />
      ) : (
        <VolumeX className="h-5 w-5 text-slate-400" />
      )}
    </button>
  );
}
