import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "@/providers/AuthProvider";
import { NetworkProvider } from "@/providers/NetworkProvider";
import "@/i18n";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NetworkProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="(stack)/scanner"
              options={{ presentation: "fullScreenModal" }}
            />
            <Stack.Screen name="(stack)/task-detail" />
            <Stack.Screen name="(stack)/post-orders" />
            <Stack.Screen name="(stack)/settings" />
          </Stack>
        </NetworkProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
