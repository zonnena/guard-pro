import React, { useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "@/stores/auth-store";
import { useShiftStore } from "@/stores/shift-store";
import { usePatrolStore } from "@/stores/patrol-store";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { colors, spacing, fontSize, fontWeight, borderRadius } from "@/constants/theme";
import type { Checkpoint } from "@/types/models";

export default function PatrolScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const activeShift = useShiftStore((s) => s.activeShift);
  const { checkpoints, scannedIds, fetchCheckpoints, fetchRecentScans } = usePatrolStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    if (activeShift?.propertyId) {
      await Promise.all([
        fetchCheckpoints(activeShift.propertyId),
        fetchRecentScans(),
      ]);
    }
    setRefreshing(false);
  }, [activeShift?.propertyId, fetchCheckpoints, fetchRecentScans]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!activeShift) {
    return (
      <View style={styles.centered}>
        <Ionicons name="shield-outline" size={64} color={colors.textLight} />
        <Text style={styles.noShiftTitle}>{t("officer.noActiveShift")}</Text>
        <Text style={styles.noShiftSubtitle}>{t("officer.startShiftFirst")}</Text>
      </View>
    );
  }

  const scannedCount = checkpoints.filter((c) => scannedIds.has(c.id)).length;

  const renderCheckpoint = ({ item }: { item: Checkpoint }) => {
    const isScanned = scannedIds.has(item.id);
    return (
      <Card style={[styles.checkpointCard, isScanned ? styles.scannedCard : undefined]}>
        <View style={styles.checkpointRow}>
          <View style={styles.checkpointInfo}>
            <Ionicons
              name={isScanned ? "checkmark-circle" : "ellipse-outline"}
              size={24}
              color={isScanned ? colors.success : colors.textLight}
            />
            <View>
              <Text style={styles.checkpointName}>{item.name}</Text>
              <Text style={styles.checkpointType}>{item.scanType}</Text>
            </View>
          </View>
          {isScanned && <Badge label={t("officer.gpsVerified")} variant="success" />}
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            {t("officer.checkpointsScanned", {
              count: scannedCount,
              total: checkpoints.length,
            })}
          </Text>
          <Text style={styles.progressPercent}>
            {checkpoints.length > 0
              ? Math.round((scannedCount / checkpoints.length) * 100)
              : 0}
            %
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width:
                  checkpoints.length > 0
                    ? `${(scannedCount / checkpoints.length) * 100}%`
                    : "0%",
              },
            ]}
          />
        </View>
      </View>

      {/* Scan Button */}
      <Button
        title={t("officer.scanCheckpoint")}
        onPress={() => router.push("/(stack)/scanner")}
        size="lg"
        icon={<Ionicons name="qr-code" size={20} color={colors.textOnPrimary} />}
        style={styles.scanButton}
      />

      {/* Checkpoint List */}
      <FlatList
        data={checkpoints}
        keyExtractor={(item) => item.id}
        renderItem={renderCheckpoint}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{t("officer.noCheckpoints")}</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
    gap: spacing.sm,
  },
  noShiftTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    marginTop: spacing.md,
  },
  noShiftSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: "center",
  },
  progressContainer: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  progressText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  progressPercent: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.success,
    borderRadius: 4,
  },
  scanButton: {
    margin: spacing.md,
  },
  list: {
    padding: spacing.md,
    paddingTop: 0,
    gap: spacing.sm,
  },
  checkpointCard: {
    marginBottom: spacing.sm,
  },
  scannedCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  checkpointRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  checkpointInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    flex: 1,
  },
  checkpointName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text,
  },
  checkpointType: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  emptyText: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: fontSize.md,
    padding: spacing.xl,
  },
});
