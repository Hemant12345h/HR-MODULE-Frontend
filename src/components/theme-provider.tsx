"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export type ThemeName = "light" | "dark" | "ocean" | "sunset" | "emerald";

interface ThemeProviderProps {
  children: React.ReactNode;
  /** Default theme: "light" | "dark" | "system" | custom */
  defaultTheme?: string;
  /** Key used for localStorage */
  storageKey?: string;
  /** Whether to follow system theme */
  enableSystem?: boolean;
}

/**
 * ✅ Extended ThemeProvider for HRM
 * Allows configurable defaultTheme, storageKey, and enableSystem
 */
export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = "hrm-ui-theme",
  enableSystem = false,
}: ThemeProviderProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div suppressHydrationWarning style={{ visibility: "hidden" }}>
        {children}
      </div>
    );
  }

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      storageKey={storageKey}
    >
      {children}
    </NextThemesProvider>
  );
}
