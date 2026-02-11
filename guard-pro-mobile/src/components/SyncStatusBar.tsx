import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSyncStore } from "@/stores/sync-store";
import { useTranslation } from "react-i18next";
import { colors, spacing, fontSize, borderRadius } from "@/constants/theme";

export function SyncStatusBar() {
  const { t } = useTranslation();
  const { isOnline, isSyncing, pendingScans, pendingIncidents, pendingGpsLogs, lastSyncAt } =
    useSyncStore();
  const total = pendingScans + pendingIncidents + pendingGpsLogs;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={[styles.dot, isOnline ? styles.online : styles.offlineDot]} />
        <Text style={styles.statusText}>
          {isOnline ? "Online" : t("offline.indicator")}
        </Text>
      </View>

      {total > 0 && (
        <View style={styles.row}>
          <Ionicons name="hourglass-outline" size={14} color={colors.warning} />
          <Text style={styles.pendingText}>{total} pending</Text>
        </View>
      )}

      {isSyncing && (
        <View style={styles.row}>
          <Ionicons name="sync" size={14} color={colors.accent} />
          <Text style={styles.syncText}>{t("offline.syncing")}</Text>
        </View>
      )}

      {lastSyncAt && (
        <Text style={styles.lastSync}>
          {t("offline.lastSync", {
            time: new Date(lastSyncAt).toLocaleTimeString(),
          })}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  online: {
    backgroundColor: colors.success,
  },
  offlineDot: {
    backgroundColor: colors.danger,
  },
  statusText: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
  },
  pendingText: {
    fontSize: fontSize.sm,
    color: colors.warning,
  },
  syncText: {
    fontSize: fontSize.sm,
    color: colors.accent,
  },
  lastSync: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
});
