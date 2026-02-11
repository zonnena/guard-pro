import { apiClient } from "./client";
import type { UploadResponse } from "@/types/api";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";

export async function uploadFile(fileUri: string, mimeType?: string): Promise<string> {
  const formData = new FormData();

  const fileName = fileUri.split("/").pop() || "file";
  const type = mimeType || guessContentType(fileName);

  // React Native FormData accepts this shape
  formData.append("file", {
    uri: Platform.OS === "ios" ? fileUri.replace("file://", "") : fileUri,
    name: fileName,
    type,
  } as unknown as Blob);

  const res = await apiClient.post<UploadResponse>("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  });

  return res.data.url;
}

function guessContentType(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    case "m4a":
      return "audio/mp4";
    case "mp3":
      return "audio/mpeg";
    case "wav":
      return "audio/wav";
    case "webm":
      return "audio/webm";
    default:
      return "application/octet-stream";
  }
}
