import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, RefreshControl } from "react-native";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { useShiftStore } from "@/stores/shift-store";
import { getPostOrders } from "@/api/post-orders";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { PostOrder } from "@/types/models";
import { colors, spacing, fontSize, fontWeight } from "@/constants/theme";

export default function PostOrdersScreen() {
  const { t } = useTranslation();
  const propertyId = useShiftStore((s) => s.activeShift?.propertyId ?? s.selectedPropertyId);
  const [orders, setOrders] = useState<PostOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const data = await getPostOrders(propertyId ?? undefined);
      setOrders(data);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [propertyId]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <>
      <Stack.Screen options={{ title: t("postOrders.title") }} />
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        renderItem={({ item }) => (
          <Card>
            <Text style={styles.orderTitle}>{item.title}</Text>
            <Text style={styles.orderContent}>{item.content}</Text>
            <Text style={styles.orderDate}>
              {new Date(item.updatedAt).toLocaleDateString()}
            </Text>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.textLight} />
            <Text style={styles.emptyText}>{t("postOrders.noOrders")}</Text>
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.md,
    gap: spacing.md,
    flexGrow: 1,
  },
  orderTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  orderContent: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  orderDate: {
    fontSize: fontSize.xs,
    color: colors.textLight,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xxl,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
});
