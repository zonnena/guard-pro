import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/stores/auth-store";
import { useShiftStore } from "@/stores/shift-store";
import { useSyncStore } from "@/stores/sync-store";
import { useLocation } from "@/hooks/useLocation";
import { createIncident } from "@/api/incidents";
import { uploadFile } from "@/api/upload";
import { addPendingIncident } from "@/services/offline-db";
import { updatePendingCounts } from "@/services/sync-engine";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Severity, IssueCategory, Urgency } from "@/types/models";
import { colors, spacing, fontSize, fontWeight, borderRadius } from "@/constants/theme";

const SEVERITY_OPTIONS = [Severity.LOW, Severity.MEDIUM, Severity.HIGH, Severity.CRITICAL];
const CATEGORY_OPTIONS = [IssueCategory.SECURITY, IssueCategory.MAINTENANCE, IssueCategory.PARKING];
const URGENCY_OPTIONS = [Urgency.ROUTINE, Urgency.ELEVATED, Urgency.URGENT];

export default function ReportScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const activeShift = useShiftStore((s) => s.activeShift);
  const isOnline = useSyncStore((s) => s.isOnline);
  const { getCurrentLocation } = useLocation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity>(Severity.MEDIUM);
  const [category, setCategory] = useState<IssueCategory>(IssueCategory.SECURITY);
  const [urgency, setUrgency] = useState<Urgency>(Urgency.ROUTINE);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Camera permission is required");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleStartRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Microphone permission is required");
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(rec);
      setIsRecording(true);
    } catch (err) {
      Alert.alert("Error", "Failed to start recording");
    }
  };

  const handleStopRecording = async () => {
    if (!recording) return;
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setAudioUri(uri);
      setRecording(null);
      setIsRecording(false);
    } catch {
      setIsRecording(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !user) return;
    setIsSubmitting(true);

    try {
      const loc = await getCurrentLocation();

      const incidentData = {
        title: title.trim(),
        description: description.trim(),
        severity,
        category,
        urgency,
        reportedBy: user.id,
        propertyId: activeShift?.propertyId,
        latitude: loc?.latitude ?? undefined,
        longitude: loc?.longitude ?? undefined,
      };

      if (isOnline) {
        let photoUrl: string | undefined;
        let audioUrl: string | undefined;

        if (photoUri) photoUrl = await uploadFile(photoUri, "image/jpeg");
        if (audioUri) audioUrl = await uploadFile(audioUri, "audio/mp4");

        await createIncident({ ...incidentData, photoUrl, audioUrl });
      } else {
        await addPendingIncident(incidentData, photoUri ?? undefined, audioUri ?? undefined);
        await updatePendingCounts();
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t("common.done"), t("incidents.submitted"));
      resetForm();
    } catch (err) {
      // Save offline on failure
      const loc = await getCurrentLocation();
      await addPendingIncident(
        {
          title: title.trim(),
          description: description.trim(),
          severity,
          category,
          urgency,
          reportedBy: user!.id,
          propertyId: activeShift?.propertyId,
          latitude: loc?.latitude ?? undefined,
          longitude: loc?.longitude ?? undefined,
        },
        photoUri ?? undefined,
        audioUri ?? undefined
      );
      await updatePendingCounts();
      Alert.alert("Saved offline", "Will sync when connection is restored");
      resetForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSeverity(Severity.MEDIUM);
    setCategory(IssueCategory.SECURITY);
    setUrgency(Urgency.ROUTINE);
    setPhotoUri(null);
    setAudioUri(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Input
          label={t("incidents.incidentTitle")}
          value={title}
          onChangeText={setTitle}
          placeholder="Brief incident title"
        />

        <Input
          label={t("incidents.incidentDescription")}
          value={description}
          onChangeText={setDescription}
          placeholder="Detailed description of what happened"
          multiline
          numberOfLines={4}
          style={{ minHeight: 100, textAlignVertical: "top" }}
        />

        {/* Severity */}
        <Text style={styles.label}>{t("incidents.severity")}</Text>
        <View style={styles.optionRow}>
          {SEVERITY_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.optionChip, severity === s && styles.optionSelected]}
              onPress={() => setSeverity(s)}
            >
              <Text
                style={[styles.optionText, severity === s && styles.optionTextSelected]}
              >
                {t(`severity.${s}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category */}
        <Text style={styles.label}>{t("incidents.category")}</Text>
        <View style={styles.optionRow}>
          {CATEGORY_OPTIONS.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.optionChip, category === c && styles.optionSelected]}
              onPress={() => setCategory(c)}
            >
              <Text
                style={[styles.optionText, category === c && styles.optionTextSelected]}
              >
                {t(`category.${c}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Urgency */}
        <Text style={styles.label}>{t("incidents.urgency")}</Text>
        <View style={styles.optionRow}>
          {URGENCY_OPTIONS.map((u) => (
            <TouchableOpacity
              key={u}
              style={[styles.optionChip, urgency === u && styles.optionSelected]}
              onPress={() => setUrgency(u)}
            >
              <Text
                style={[styles.optionText, urgency === u && styles.optionTextSelected]}
              >
                {t(`urgency.${u}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Photo */}
        <Text style={styles.label}>{t("incidents.addPhoto")}</Text>
        <View style={styles.mediaRow}>
          <Button
            title={t("incidents.takePhoto")}
            onPress={handleTakePhoto}
            variant="outline"
            size="sm"
            icon={<Ionicons name="camera" size={16} color={colors.primary} />}
          />
          <Button
            title={t("incidents.choosePhoto")}
            onPress={handlePickPhoto}
            variant="outline"
            size="sm"
            icon={<Ionicons name="images" size={16} color={colors.primary} />}
          />
        </View>
        {photoUri && (
          <View style={styles.preview}>
            <Image source={{ uri: photoUri }} style={styles.previewImage} />
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => setPhotoUri(null)}
            >
              <Ionicons name="close-circle" size={24} color={colors.danger} />
            </TouchableOpacity>
          </View>
        )}

        {/* Audio */}
        <Text style={styles.label}>{t("incidents.addAudio")}</Text>
        {isRecording ? (
          <Button
            title={t("incidents.tapToStop")}
            onPress={handleStopRecording}
            variant="danger"
            icon={<Ionicons name="stop" size={16} color={colors.textOnPrimary} />}
          />
        ) : (
          <Button
            title={audioUri ? "Re-record" : t("incidents.addAudio")}
            onPress={handleStartRecording}
            variant="outline"
            icon={<Ionicons name="mic" size={16} color={colors.primary} />}
          />
        )}
        {audioUri && !isRecording && (
          <Text style={styles.audioReady}>Audio recorded ✓</Text>
        )}

        {/* Submit */}
        <Button
          title={isSubmitting ? t("incidents.submitting") : t("incidents.submitReport")}
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={!title.trim() || !description.trim()}
          size="lg"
          style={styles.submitBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.textOnPrimary,
    fontWeight: fontWeight.semibold,
  },
  mediaRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  preview: {
    position: "relative",
    marginBottom: spacing.md,
  },
  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceAlt,
  },
  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  audioReady: {
    fontSize: fontSize.sm,
    color: colors.success,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  submitBtn: {
    marginTop: spacing.lg,
  },
});
