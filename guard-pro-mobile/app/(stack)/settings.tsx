import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, I18nManager, Alert } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import * as Updates from "expo-updates";
import { useSettingsStore } from "@/stores/settings-store";
import { Card } from "@/components/ui/Card";
import { colors, spacing, fontSize, fontWeight, borderRadius } from "@/constants/theme";

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { locale, setLocale } = useSettingsStore();

  const handleLanguageChange = async (newLocale: "en" | "he") => {
    if (newLocale === locale) return;

    await setLocale(newLocale);
    await i18n.changeLanguage(newLocale);

    const shouldBeRTL = newLocale === "he";
    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.forceRTL(shouldBeRTL);
      Alert.alert(
        "Restart Required",
        "The app needs to restart to apply the language change.",
        [
          {
            text: "OK",
            onPress: async () => {
              try {
                await Updates.reloadAsync();
              } catch {
                // Dev mode - can't reload
              }
            },
          },
        ]
      );
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: t("settings.title") }} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Card>
          <Text style={styles.sectionTitle}>{t("settings.language")}</Text>

          <TouchableOpacity
            style={[styles.langOption, locale === "en" && styles.langSelected]}
            onPress={() => handleLanguageChange("en")}
          >
            <Text style={styles.langText}>{t("settings.english")}</Text>
            {locale === "en" && (
              <Ionicons name="checkmark" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.langOption, locale === "he" && styles.langSelected]}
            onPress={() => handleLanguageChange("he")}
          >
            <Text style={styles.langText}>{t("settings.hebrew")}</Text>
            {locale === "he" && (
              <Ionicons name="checkmark" size={20} color={colors.primary} />
            )}
          </TouchableOpacity>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>{t("settings.about")}</Text>
          <Text style={styles.aboutText}>
            {t("settings.version", { version: "1.0.0" })}
          </Text>
          <Text style={styles.aboutText}>GuardPro Mobile</Text>
        </Card>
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
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  langOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xs,
  },
  langSelected: {
    backgroundColor: colors.surfaceAlt,
  },
  langText: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  aboutText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
});
