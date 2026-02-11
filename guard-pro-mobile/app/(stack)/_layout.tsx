import React from "react";
import { Stack } from "expo-router";
import { colors } from "@/constants/theme";

export default function StackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.textOnPrimary,
        headerTitleStyle: { fontWeight: "600" },
      }}
    />
  );
}
