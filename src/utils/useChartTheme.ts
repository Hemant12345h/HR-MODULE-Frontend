// src/utils/useChartTheme.ts
import { useEffect, useState } from "react";

export type ChartTheme = {
  primary: string;
  text: string;
  grid: string;
  muted: string;

  good: string;
  warn: string;
  info: string;
  bad: string;
  purple: string;
};

function toColor(raw: string, fallback: string) {
  const r = (raw || "").trim();
  if (!r) return fallback;
  if (r.startsWith("#") || r.startsWith("rgb(") || r.startsWith("hsl(")) return r;
  if (r.includes("%") || r.includes(" ")) return `hsl(${r})`;
  return r;
}

function readVar(name: string, fallback: string): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return toColor(raw, fallback);
}

export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = useState<ChartTheme>({
    primary: "hsl(220 80% 56%)",
    text: "hsl(222.2 84% 4.9%)",
    grid: "hsl(220 15% 85%)",
    muted: "hsl(210 16% 96%)",

    good: "hsl(142 71% 45%)",
    warn: "hsl(38 92% 50%)",
    info: "hsl(199 89% 48%)",
    bad: "hsl(0 84% 60%)",
    purple: "hsl(262 83% 58%)",
  });

  useEffect(() => {
    const update = () => {
      setTheme({
        primary: readVar("--primary", "hsl(220 80% 56%)"),
        text: readVar("--foreground", "hsl(222.2 84% 4.9%)"),
        grid: readVar("--border", "hsl(220 15% 85%)"),
        muted: readVar("--muted", "hsl(210 16% 96%)"),

        // optional custom vars (fallback if not defined)
        good: readVar("--chart-good", "hsl(142 71% 45%)"),
        warn: readVar("--chart-warn", "hsl(38 92% 50%)"),
        info: readVar("--chart-info", "hsl(199 89% 48%)"),
        bad: readVar("--destructive", "hsl(0 84% 60%)"),
        purple: readVar("--chart-purple", "hsl(262 83% 58%)"),
      });
    };

    update();

    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return theme;
}
