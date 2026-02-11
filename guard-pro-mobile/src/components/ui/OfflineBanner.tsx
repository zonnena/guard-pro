import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSyncStore } from "@/stores/sync-store";
import { syncAll } from "@/services/sync-engine";
import { useTranslation } from "react-i18next";
import { colors, spacing, fontSize } from "@/constants/theme";

export function OfflineBanner() {
  const { t } = useTranslation();
  const { isOnline, isSyncing, pendingScans, pendingIncidents, pendingGpsLogs } =
    useSyncStore();

  const totalPending = pendingScans + pendingIncidents + pendingGpsLogs;

  if (isOnline && totalPending === 0) return null;

  return (
    <View style={[styles.banner, !isOnline ? styles.offline : styles.pending]}>
      <View style={styles.row}>
        <Ionicons
          name={!isOnline ? "cloud-offline" : "cloud-upload"}
          size={16}
          color={colors.textOnPrimary}
        />
        <Text style={styles.text}>
          {!isOnline
            ? t("offline.indicator")
            : isSyncing
            ? t("offline.syncing")
            : t("offline.pendingSync", { count: totalPending })}
        </Text>
      </View>
      {isOnline && totalPending > 0 && !isSyncing && (
        <TouchableOpacity onPress={syncAll}>
          <Text style={styles.syncBtn}>{t("offline.syncNow")}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  offline: {
    backgroundColor: colors.offline,
  },
  pending: {
    backgroundColor: colors.syncing,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  text: {
    color: colors.textOnPrimary,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  syncBtn: {
    color: colors.textOnPrimary,
    fontSize: fontSize.sm,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
