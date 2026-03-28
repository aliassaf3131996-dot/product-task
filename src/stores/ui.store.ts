import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { Appearance } from "react-native";

import { mmkvStorage } from "@/utils/storage";

type Theme = "light" | "dark" | "system";

interface UIState {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
}

function resolveTheme(theme: Theme): "light" | "dark" {
  if (theme === "system") {
    return Appearance.getColorScheme() === "dark" ? "dark" : "light";
  }
  return theme;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: "system",
      resolvedTheme: resolveTheme("system"),
      setTheme: (theme) => set({ theme, resolvedTheme: resolveTheme(theme) }),
    }),
    {
      name: "ui-storage",
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.resolvedTheme = resolveTheme(state.theme);
        }
      },
    },
  ),
);
