"use client";

import { useEffect } from "react";
import { useThemeStore, ThemeName } from "@/store/theme.store";

export function useAppTheme() {
  const theme = useThemeStore((s) => s.theme);
  const themeTick = useThemeStore((s) => s.themeTick);
  const setTheme = useThemeStore((s) => s.setTheme);

  // Load saved theme only once
  useEffect(() => {
    const saved = localStorage.getItem("hrm-ui-theme") as ThemeName | null;
    if (saved && saved !== theme) {
      setTheme(saved);
    }
  }, []);

  return { theme, themeTick, setTheme };
}
