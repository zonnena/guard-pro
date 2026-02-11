import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Locale = "en" | "he";

interface SettingsState {
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
  loadSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  locale: "en",

  setLocale: async (locale) => {
    set({ locale });
    try {
      await AsyncStorage.setItem("locale", locale);
    } catch {
      // ignore storage errors
    }
  },

  loadSettings: async () => {
    try {
      const locale = await AsyncStorage.getItem("locale");
      if (locale === "en" || locale === "he") {
        set({ locale });
      }
    } catch {
      // ignore
    }
  },
}));
