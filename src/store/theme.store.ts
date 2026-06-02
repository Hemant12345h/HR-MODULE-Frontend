// src\store\theme.store.ts

import { create } from "zustand";

export type ThemeName = "light" | "dark" | "ocean" | "sunset" | "emerald";

interface ThemeState {
  theme: ThemeName;
  themeTick: number;
  setTheme: (t: ThemeName) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: "light",
  themeTick: 0,

  setTheme: (t) => {
    const html = document.documentElement;

    html.classList.remove("light", "dark", "ocean", "sunset", "emerald");
    html.classList.add(t);

    localStorage.setItem("hrm-ui-theme", t);

    set((s) => ({
      theme: t,
      themeTick: s.themeTick + 1, // Force rerender
    }));
  },
}));
