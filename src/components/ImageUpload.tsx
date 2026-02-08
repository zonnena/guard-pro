"use client";

import { useState, useRef, useCallback } from "react";
import { Camera, X, Loader2 } from "lucide-react";

interface ImageUploadProps {
  name: string;
  currentUrl?: string | null;
  onUrlChange?: (url: string | null) => void;
}

export default function ImageUpload({ name, currentUrl, onUrlChange }: ImageUploadProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(currentUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const uploadFile = useCallback(async (file: File) => {
    setError(null);

    // Client-side validation
    if (!file.type.startsWith("image/")) {
      setError("File must be an image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      return;
    }

    setUploading(true);
    setFileName(file.name);
    setFileSize(formatFileSize(file.size));

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await res.json();
      setImageUrl(data.url);
      onUrlChange?.(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setFileName(null);
      setFileSize(null);
    } finally {
      setUploading(false);
    }
  }, [onUrlChange]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) uploadFile(file);
    },
    [uploadFile]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleRemove = () => {
    setImageUrl(null);
    setFileName(null);
    setFileSize(null);
    setError(null);
    onUrlChange?.(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {/* Hidden input to pass the URL with the form */}
      <input type="hidden" name={name} value={imageUrl ?? ""} />

      {imageUrl ? (
        /* Preview */
        <div className="relative inline-block">
          <img
            src={imageUrl}
            alt="Uploaded photo"
            className="max-h-48 rounded-lg object-cover border border-gray-200"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md"
          >
            <X className="h-4 w-4" />
          </button>
          {fileName && fileSize && (
            <p className="mt-2 text-xs text-gray-500">
              {fileName} ({fileSize})
            </p>
          )}
        </div>
      ) : (
        /* Drop zone */
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-blue-400 bg-blue-50"
              : "border-gray-300 hover:border-blue-400"
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-500">Uploading...</p>
              {fileName && fileSize && (
                <p className="text-xs text-gray-400">
                  {fileName} ({fileSize})
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Camera className="h-8 w-8 text-gray-400" />
              <p className="text-sm text-gray-500">
                Drag & drop an image here, or click to select
              </p>
              <p className="text-xs text-gray-400">Max 5MB, images only</p>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}
