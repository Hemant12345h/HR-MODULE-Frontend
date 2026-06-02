// src\utils\useThemeColors.ts

import { useEffect, useState } from "react";

export function useThemeColors() {
  const [colors, setColors] = useState({
    primary: "#4f46e5",
    text: "#111827",
    grid: "rgba(0,0,0,0.1)",
    muted: "#e5e7eb",
  });

  const read = (v: string) =>
    getComputedStyle(document.documentElement)
      .getPropertyValue(v)
      .trim();

  useEffect(() => {
    const primary = read("--primary");
    const fg = read("--foreground");
    const border = read("--border");
    const muted = read("--muted");

    setColors({
      primary: primary || "#4f46e5",
      text: fg || "#111827",
      grid: `${border || "rgba(0,0,0,0.15)"}`,
      muted: muted || "#e5e7eb",
    });
  }, []);

  return colors;
}
