//  src\utils\chartColors.ts

export const chartColors = (theme: string) => {
  const isDark = theme === "dark";

  return {
    text: isDark ? "#e5e7eb" : "#1f2937",
    grid: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
    bgMuted: isDark ? "#374151" : "#e5e7eb",
    primary: getComputedStyle(document.documentElement)
      .getPropertyValue("--primary")
      .trim()
      .replace(" ", ""),
  };
};
