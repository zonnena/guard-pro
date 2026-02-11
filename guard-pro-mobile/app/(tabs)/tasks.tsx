import React, { useEffect, useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAuthStore } from "@/stores/auth-store";
import { getTasks, completeTask } from "@/api/tasks";
import { useCountdown } from "@/hooks/useCountdown";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { Task } from "@/types/models";
import { TaskStatus, Priority } from "@/types/models";
import { colors, spacing, fontSize, fontWeight } from "@/constants/theme";

function TaskCard({ task, onComplete }: { task: Task; onComplete: (id: string) => void }) {
  const { t } = useTranslation();
  const { timeLeft, isOverdue } = useCountdown(task.dueAt);

  const priorityVariant = {
    [Priority.LOW]: "info" as const,
    [Priority.MEDIUM]: "warning" as const,
    [Priority.HIGH]: "danger" as const,
    [Priority.URGENT]: "danger" as const,
  };

  const isCompleted = task.status === TaskStatus.COMPLETED;

  return (
    <Card style={[styles.taskCard, isOverdue && !isCompleted ? styles.overdueCard : undefined]}>
      <View style={styles.taskHeader}>
        <View style={styles.taskTitleRow}>
          <Ionicons
            name={isCompleted ? "checkmark-circle" : "ellipse-outline"}
            size={22}
            color={isCompleted ? colors.success : colors.textLight}
          />
          <Text style={[styles.taskTitle, isCompleted && styles.completedTitle]}>
            {task.title}
          </Text>
        </View>
        <Badge
          label={t(`priority.${task.priority}`)}
          variant={priorityVariant[task.priority]}
        />
      </View>

      {task.description && (
        <Text style={styles.taskDescription} numberOfLines={2}>
          {task.description}
        </Text>
      )}

      <View style={styles.taskFooter}>
        {timeLeft ? (
          <View style={styles.countdownRow}>
            <Ionicons
              name="time-outline"
              size={14}
              color={isOverdue ? colors.danger : colors.textSecondary}
            />
            <Text
              style={[styles.countdown, isOverdue && styles.overdueText]}
            >
              {timeLeft}
            </Text>
          </View>
        ) : null}

        {!isCompleted && (
          <Button
            title={t("tasks.markComplete")}
            onPress={() => onComplete(task.id)}
            variant="outline"
            size="sm"
          />
        )}
      </View>
    </Card>
  );
}

export default function TasksScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getTasks(user.id);
      setTasks(data);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleComplete = async (taskId: string) => {
    try {
      await completeTask(taskId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? { ...t, status: TaskStatus.COMPLETED, completedAt: new Date().toISOString() }
            : t
        )
      );
    } catch {
      Alert.alert("Error", "Failed to complete task");
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TaskCard task={item} onComplete={handleComplete} />
      )}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="checkbox-outline" size={64} color={colors.textLight} />
          <Text style={styles.emptyText}>{t("tasks.noTasks")}</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.md,
    gap: spacing.sm,
    flexGrow: 1,
  },
  taskCard: {
    marginBottom: spacing.sm,
  },
  overdueCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.danger,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.xs,
  },
  taskTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  taskTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    color: colors.text,
    flex: 1,
  },
  completedTitle: {
    textDecorationLine: "line-through",
    color: colors.textSecondary,
  },
  taskDescription: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginStart: 30,
    marginBottom: spacing.sm,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginStart: 30,
  },
  countdownRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  countdown: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  overdueText: {
    color: colors.danger,
    fontWeight: fontWeight.semibold,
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
