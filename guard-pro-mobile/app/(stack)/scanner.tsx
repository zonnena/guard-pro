import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, Alert, ActivityIndicator, Linking, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Camera, CameraView, type BarcodeScanningResult } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "@/stores/auth-store";
import { useShiftStore } from "@/stores/shift-store";
import { usePatrolStore } from "@/stores/patrol-store";
import { useSyncStore } from "@/stores/sync-store";
import { useLocation } from "@/hooks/useLocation";
import { recordScan } from "@/api/scan";
import { addPendingScan } from "@/services/offline-db";
import { updatePendingCounts } from "@/services/sync-engine";
import { Button } from "@/components/ui/Button";
import type { QrCodeData } from "@/types/models";
import { colors, spacing, fontSize, fontWeight } from "@/constants/theme";

export default function ScannerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const activeShift = useShiftStore((s) => s.activeShift);
  const { recordScan: recordScanLocal } = usePatrolStore();
  const isOnline = useSyncStore((s) => s.isOnline);
  const { getCurrentLocation } = useLocation();
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  const handleBarCodeScanned = useCallback(
    async (result: BarcodeScanningResult) => {
      const { data } = result;
      if (scanned || processing || !user) return;
      setScanned(true);
      setProcessing(true);

      try {
        let qrData: QrCodeData;
        try {
          qrData = JSON.parse(data);
        } catch {
          Alert.alert("Invalid QR", "This QR code is not a valid checkpoint code");
          setScanned(false);
          setProcessing(false);
          return;
        }

        if (!qrData.checkpointId) {
          Alert.alert("Invalid QR", "Missing checkpoint ID");
          setScanned(false);
          setProcessing(false);
          return;
        }

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const loc = await getCurrentLocation();

        const scanData = {
          userId: user.id,
          checkpointId: qrData.checkpointId,
          latitude: loc?.latitude ?? undefined,
          longitude: loc?.longitude ?? undefined,
          shiftId: activeShift?.id,
          deviceId: "mobile-app",
        };

        if (isOnline) {
          try {
            const result = await recordScan(scanData);
            recordScanLocal(result);
            Alert.alert(
              t("officer.scanSuccess"),
              qrData.name || "Checkpoint scanned",
              [{ text: "OK", onPress: () => router.back() }]
            );
          } catch {
            await addPendingScan(scanData);
            await updatePendingCounts();
            Alert.alert("Saved offline", "Scan will sync when online", [
              { text: "OK", onPress: () => router.back() },
            ]);
          }
        } else {
          await addPendingScan(scanData);
          await updatePendingCounts();
          Alert.alert("Saved offline", "Scan will sync when online", [
            { text: "OK", onPress: () => router.back() },
          ]);
        }
      } catch (err) {
        Alert.alert(t("officer.scanFailed"), "Please try again");
        setScanned(false);
      } finally {
        setProcessing(false);
      }
    },
    [scanned, processing, user, isOnline, activeShift]
  );

  // Loading state
  if (hasPermission === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.permText}>Requesting camera permission...</Text>
      </View>
    );
  }

  // Permission denied
  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permText}>
          Camera access is required to scan QR codes.
        </Text>
        <Text style={styles.permSubText}>
          Please enable camera permission in your device settings.
        </Text>
        <Button
          title="Open Settings"
          onPress={() => Linking.openSettings()}
        />
        <Button
          title="Try Again"
          onPress={async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === "granted");
          }}
          variant="secondary"
        />
        <Button
          title={t("common.back")}
          onPress={() => router.back()}
          variant="ghost"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        onCameraReady={() => setCameraReady(true)}
      >
        <View style={styles.overlay}>
          {!cameraReady && (
            <ActivityIndicator
              size="large"
              color="#fff"
              style={{ marginBottom: spacing.lg }}
            />
          )}
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <Text style={styles.instruction}>
            {cameraReady ? t("officer.pointAtQr") : "Starting camera..."}
          </Text>
        </View>
      </CameraView>

      {scanned && !processing && (
        <View style={styles.rescanBar}>
          <Button
            title="Scan Again"
            onPress={() => setScanned(false)}
            variant="secondary"
          />
        </View>
      )}

      <View style={styles.closeBar}>
        <Button
          title={t("common.close")}
          onPress={() => router.back()}
          variant="ghost"
          style={{ marginTop: spacing.sm }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  permText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  permSubText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  scanArea: {
    width: 250,
    height: 250,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: colors.textOnPrimary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  instruction: {
    color: colors.textOnPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    marginTop: spacing.lg,
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  rescanBar: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  closeBar: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
  },
});
