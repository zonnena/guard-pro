import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { completeTask } from "@/api/tasks";
import { useCountdown } from "@/hooks/useCountdown";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { Task } from "@/types/models";
import { TaskStatus, Priority } from "@/types/models";
import { colors, spacing, fontSize, fontWeight } from "@/constants/theme";

export default function TaskDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ task: string }>();
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    if (params.task) {
      try {
        setTask(JSON.parse(params.task));
      } catch {
        router.back();
      }
    }
  }, [params.task, router]);

  const { timeLeft, isOverdue } = useCountdown(task?.dueAt ?? null);

  if (!task) return <LoadingSpinner />;

  const isCompleted = task.status === TaskStatus.COMPLETED;

  const handleComplete = async () => {
    try {
      await completeTask(task.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTask({
        ...task,
        status: TaskStatus.COMPLETED,
        completedAt: new Date().toISOString(),
      });
    } catch {
      Alert.alert("Error", "Failed to complete task");
    }
  };

  const priorityVariant = {
    [Priority.LOW]: "info" as const,
    [Priority.MEDIUM]: "warning" as const,
    [Priority.HIGH]: "danger" as const,
    [Priority.URGENT]: "danger" as const,
  };

  return (
    <>
      <Stack.Screen options={{ title: task.title }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.header}>
            <Text style={styles.title}>{task.title}</Text>
            <Badge
              label={t(`priority.${task.priority}`)}
              variant={priorityVariant[task.priority]}
            />
          </View>

          {task.description && (
            <Text style={styles.description}>{task.description}</Text>
          )}

          <View style={styles.metaRow}>
            <Ionicons name="flag" size={16} color={colors.textSecondary} />
            <Text style={styles.metaText}>
              {t("common.status")}: {t(`taskStatus.${task.status}`)}
            </Text>
          </View>

          {task.dueAt && (
            <View style={styles.metaRow}>
              <Ionicons
                name="time"
                size={16}
                color={isOverdue ? colors.danger : colors.textSecondary}
              />
              <Text style={[styles.metaText, isOverdue && styles.overdueText]}>
                {timeLeft}
              </Text>
            </View>
          )}

          {task.assignee && (
            <View style={styles.metaRow}>
              <Ionicons name="person" size={16} color={colors.textSecondary} />
              <Text style={styles.metaText}>{task.assignee.name}</Text>
            </View>
          )}

          <Text style={styles.dateText}>
            Created: {new Date(task.createdAt).toLocaleDateString()}
          </Text>

          {task.completedAt && (
            <Text style={styles.dateText}>
              Completed: {new Date(task.completedAt).toLocaleString()}
            </Text>
          )}
        </Card>

        {!isCompleted && (
          <Button
            title={t("tasks.markComplete")}
            onPress={handleComplete}
            size="lg"
            icon={<Ionicons name="checkmark-circle" size={20} color={colors.textOnPrimary} />}
          />
        )}
      </ScrollView>
    </>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    flex: 1,
    marginEnd: spacing.sm,
  },
  description: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  metaText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  overdueText: {
    color: colors.danger,
    fontWeight: fontWeight.semibold,
  },
  dateText: {
    fontSize: fontSize.xs,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
});
