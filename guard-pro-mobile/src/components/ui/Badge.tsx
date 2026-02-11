import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, borderRadius, spacing, fontSize } from "@/constants/theme";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  default: { bg: colors.surfaceAlt, text: colors.text },
  success: { bg: "#c6f6d5", text: "#22543d" },
  warning: { bg: "#fefcbf", text: "#744210" },
  danger: { bg: "#fed7d7", text: "#742a2a" },
  info: { bg: "#bee3f8", text: "#2a4365" },
};

export function Badge({ label, variant = "default" }: BadgeProps) {
  const c = variantColors[variant];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
});
