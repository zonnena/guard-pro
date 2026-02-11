import React, { useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useAuthStore } from "@/stores/auth-store";
import { useShiftStore } from "@/stores/shift-store";
import { useLocation } from "@/hooks/useLocation";
import { useElapsedTime } from "@/hooks/useElapsedTime";
import { useBackgroundGps } from "@/hooks/useBackgroundGps";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { colors, spacing, fontSize, fontWeight, borderRadius } from "@/constants/theme";

export default function HomeScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const {
    activeShift,
    properties,
    selectedPropertyId,
    isLoading,
    fetchProperties,
    fetchActiveShift,
    startShift,
    endShift,
    setSelectedProperty,
  } = useShiftStore();
  const { getCurrentLocation } = useLocation();
  const { startTracking, stopTracking } = useBackgroundGps();
  const elapsed = useElapsedTime(activeShift?.startedAt ?? null);
  const [refreshing, setRefreshing] = React.useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchProperties(), user ? fetchActiveShift(user.id) : Promise.resolve()]);
    setRefreshing(false);
  }, [fetchProperties, fetchActiveShift, user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleStartShift = async () => {
    if (!user || !selectedPropertyId) return;
    try {
      const loc = await getCurrentLocation();
      await startShift(
        user.id,
        selectedPropertyId,
        loc?.latitude ?? undefined,
        loc?.longitude ?? undefined
      );
      await startTracking();
    } catch {
      Alert.alert("Error", "Failed to start shift");
    }
  };

  const handleEndShift = async () => {
    Alert.alert(t("officer.endShift"), t("common.confirm") + "?", [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.confirm"),
        style: "destructive",
        onPress: async () => {
          try {
            const loc = await getCurrentLocation();
            await endShift(loc?.latitude ?? undefined, loc?.longitude ?? undefined);
            await stopTracking();
          } catch {
            Alert.alert("Error", "Failed to end shift");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      {/* Welcome */}
      <Text style={styles.greeting}>
        {t("dashboard.welcome")}, {user?.name?.split(" ")[0] ?? ""}
      </Text>

      {/* Active Shift Card */}
      {activeShift ? (
        <Card style={styles.shiftCard}>
          <View style={styles.shiftHeader}>
            <View style={styles.shiftBadge}>
              <Ionicons name="radio-button-on" size={12} color={colors.success} />
              <Text style={styles.shiftBadgeText}>{t("officer.shiftActive")}</Text>
            </View>
          </View>

          <Text style={styles.propertyName}>
            {activeShift.property?.name ?? "Property"}
          </Text>
          {activeShift.property?.address && (
            <Text style={styles.propertyAddress}>{activeShift.property.address}</Text>
          )}

          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={24} color={colors.primary} />
            <Text style={styles.timer}>{elapsed || "00:00:00"}</Text>
          </View>

          <Button
            title={t("officer.endShift")}
            onPress={handleEndShift}
            variant="danger"
            loading={isLoading}
          />
        </Card>
      ) : (
        <Card>
          <Text style={styles.sectionTitle}>{t("officer.startShift")}</Text>

          {/* Property Selector */}
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>{t("officer.selectProperty")}</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedPropertyId ?? ""}
                onValueChange={(val) => setSelectedProperty(val || null)}
                style={styles.picker}
              >
                <Picker.Item label={`-- ${t("officer.selectProperty")} --`} value="" />
                {properties.map((p) => (
                  <Picker.Item key={p.id} label={p.name} value={p.id} />
                ))}
              </Picker>
            </View>
          </View>

          <Button
            title={t("officer.startShift")}
            onPress={handleStartShift}
            loading={isLoading}
            disabled={!selectedPropertyId}
            size="lg"
            icon={<Ionicons name="play" size={18} color={colors.textOnPrimary} />}
          />
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  greeting: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  shiftCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
  },
  shiftHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  shiftBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#c6f6d5",
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  shiftBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: "#22543d",
  },
  propertyName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  propertyAddress: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  timerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
  },
  timer: {
    fontSize: 36,
    fontWeight: fontWeight.bold,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  pickerContainer: {
    marginBottom: spacing.md,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
});
