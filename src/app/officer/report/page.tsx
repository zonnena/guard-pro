"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/components/DirectionProvider";
import ImageUpload from "@/components/ImageUpload";
import AudioRecorder from "@/components/AudioRecorder";
import { AlertTriangle, Send, Loader2, CheckCircle } from "lucide-react";

export default function OfficerReportPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const userId = session?.user?.id;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("MEDIUM");
  const [category, setCategory] = useState("SECURITY");
  const [urgency, setUrgency] = useState("ROUTINE");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePropertyId, setActivePropertyId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Fetch active shift to get property ID
  const fetchShift = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/shifts?userId=${userId}`);
      const shift = await res.json();
      if (shift?.property?.id) {
        setActivePropertyId(shift.property.id);
      }
    } catch {
      // ignore
    }
  }, [userId]);

  useEffect(() => {
    fetchShift();
  }, [fetchShift]);

  const handleSubmit = async () => {
    if (!title || !description || !userId) return;
    setSubmitting(true);
    setError(null);

    try {
      let audioUrl = "";
      if (audioBlob) {
        const formData = new FormData();
        formData.append("file", audioBlob, "recording.webm");
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.url) audioUrl = data.url;
      }

      let lat, lng;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
          })
        );
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch {
        // GPS not available
      }

      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          severity,
          category,
          urgency,
          reportedBy: userId,
          propertyId: activePropertyId,
          photoUrl: photoUrl || null,
          audioUrl: audioUrl || null,
          latitude: lat,
          longitude: lng,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit report");
      }

      setSubmitted(true);
      setTitle("");
      setDescription("");
      setPhotoUrl(null);
      setAudioBlob(null);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-amber-500" />
        {t("officer.report")}
      </h1>

      {submitted && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700">
          <CheckCircle className="w-5 h-5" />
          Incident reported successfully!
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Brief title..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Description *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Detailed description..."
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Severity
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="SECURITY">Security</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="PARKING">Parking</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Urgency
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="ROUTINE">Routine</option>
              <option value="ELEVATED">Elevated</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Photo Evidence
          </label>
          <ImageUpload name="photoUrl" onUrlChange={setPhotoUrl} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Audio Report
          </label>
          <AudioRecorder
            onRecordingComplete={(blob) => setAudioBlob(blob)}
            onTranscription={(text) => {
              if (!description) setDescription(text);
            }}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting || !title || !description}
          className="w-full py-3 bg-red-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
          Submit Report
        </button>
      </div>
    </div>
  );
}
