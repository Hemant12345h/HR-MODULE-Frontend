// src/compos/other/SmartTimeline.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Clock4 } from "lucide-react";

export type TimelineTone = "ok" | "warn" | "bad" | "info";

export type TimelineItem = {
  id: string;
  title: string;
  sub?: string;
  time?: string;
  tone?: TimelineTone;
  icon?: React.ComponentType<{ className?: string }>;
  href?: string;
};

type SizeValue = number | string;

type Props = {
  title?: string;
  subtitle?: string;
  items: TimelineItem[];
  heightMobile?: SizeValue;
  height?: SizeValue;
  fill?: boolean;
  className?: string;
};

function toneDot(t: TimelineTone) {
  if (t === "ok") return "bg-green-600";
  if (t === "warn") return "bg-amber-600";
  if (t === "bad") return "bg-red-600";
  return "bg-[hsl(var(--primary))]";
}

function tonePill(t: TimelineTone) {
  if (t === "ok") return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

function toCssSize(v?: SizeValue) {
  if (v === undefined || v === null || v === "") return undefined;
  return typeof v === "number" ? `${v}px` : v;
}

export default function SmartTimeline({
  title = "Timeline",
  subtitle,
  items,
  heightMobile = 320,
  height = 360,
  fill = false,
  className,
}: Props) {
  const scrollStyle = fill
    ? undefined
    : {
        height: toCssSize(heightMobile),
        maxHeight: toCssSize(height),
      };

  return (
    <div className={cn("bg-[hsl(var(--card))] flex flex-col h-full min-h-0", className)}>
      {title ? (
        <div className="px-3 py-2 border-b shrink-0">
          <div className="text-xs font-semibold">{title}</div>
          {subtitle ? <div className="text-[10px] text-muted-foreground">{subtitle}</div> : null}
        </div>
      ) : null}

      <div className="p-3 flex-1 min-h-0">
        <div
          className={cn(
            "overflow-auto pr-1 min-h-0",
            fill ? "flex-1 h-full max-h-full" : "h-full"
          )}
          style={scrollStyle}
        >
          <div className="relative min-h-full">
            <div className="absolute z-0 left-[11px] top-1 bottom-1 w-px bg-[hsl(var(--border))] pointer-events-none" />

            <div className="space-y-2 relative z-10">
              {items.map((it) => {
                const tone = it.tone ?? "info";
                const Icon = it.icon ?? Clock4;

                const row = (
                  <div
                    className={cn(
                      "border px-2 py-2 bg-[hsl(var(--card))]",
                      "hover:border-[hsl(var(--primary))] transition-colors"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold truncate">{it.title}</div>
                        {it.sub ? (
                          <div className="text-[10px] text-muted-foreground truncate mt-0.5">
                            {it.sub}
                          </div>
                        ) : null}
                      </div>

                      <span
                        className={cn(
                          "text-[10px] border px-1.5 py-[2px] whitespace-nowrap",
                          tonePill(tone)
                        )}
                      >
                        {tone === "ok"
                          ? "Done"
                          : tone === "warn"
                            ? "Pending"
                            : tone === "bad"
                              ? "Overdue"
                              : "Info"}
                      </span>
                    </div>

                    {it.time ? (
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="text-[10px] text-muted-foreground truncate">{it.time}</div>

                        <div className="border px-2 py-1 text-[10px] inline-flex items-center gap-1">
                          <Icon className="w-3 h-3" />
                          <span className="text-muted-foreground">Open</span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );

                return (
                  <div key={it.id} className="flex items-stretch gap-2">
                    <div className="w-6 flex flex-col items-center shrink-0">
                      <div
                        className={cn(
                          "w-[10px] h-[10px] mt-1 border border-[hsl(var(--background))]",
                          toneDot(tone)
                        )}
                      />
                      <div className="mt-2 w-6 h-6 border bg-[hsl(var(--card))] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      {it.href ? (
                        <a href={it.href} className="block">
                          {row}
                        </a>
                      ) : (
                        row
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}