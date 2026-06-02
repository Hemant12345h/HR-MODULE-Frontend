"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Users,
  UserPlus,
  UserMinus,
  BadgeCheck,
  Clock4,
  FileWarning,
  AlertTriangle,
} from "lucide-react";

type Tone = "ok" | "warn" | "bad" | "info";

export type PulseKpi = {
  key: string;
  label: string;
  value: string;
  sub?: string;
  tone: Tone;
  icon: React.ComponentType<{ className?: string }>;
};

function toneCls(t: Tone) {
  if (t === "ok")
    return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (t === "warn")
    return "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad")
    return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

export default function PeoplePulsePanel({
  className,
  onPick,
}: {
  className?: string;
  onPick?: (kpi: PulseKpi) => void;
}) {
  const kpis: PulseKpi[] = [
    { key: "headcount", label: "Headcount", value: "1,284", sub: "Active employees", tone: "info", icon: Users },
    { key: "newjoin", label: "New Joins (MTD)", value: "22", sub: "Onboarding running", tone: "ok", icon: UserPlus },
    { key: "attrition", label: "Attrition (MTD)", value: "1.3%", sub: "Exits: 17", tone: "warn", icon: UserMinus },
    { key: "attendance", label: "Attendance Today", value: "96.1%", sub: "Absent: 49", tone: "ok", icon: Clock4 },
    { key: "approvals", label: "Approvals Pending", value: "41", sub: "Leaves • Claims • Changes", tone: "warn", icon: AlertTriangle },
    { key: "docs", label: "Docs Expiring", value: "9", sub: "IDs • Contracts • Visas", tone: "bad", icon: FileWarning },
    { key: "compliance", label: "Compliance", value: "OK", sub: "No critical violations", tone: "ok", icon: BadgeCheck },
  ];

  return (
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col", className)}>
      {/* Different UX: slim rail */}
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">People Pulse</div>
        <div className="text-[10px] text-muted-foreground">
          Quick health across workforce
        </div>
      </div>

      <div className="p-2 space-y-2">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => onPick?.(k)}
              className={cn(
                "w-full border px-2 py-2 text-left hover:border-[hsl(var(--primary))] transition-colors",
                "bg-[hsl(var(--card))]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] text-muted-foreground truncate">
                    {k.label}
                  </div>
                  <div className="text-base font-semibold leading-tight">
                    {k.value}
                  </div>
                  {k.sub ? (
                    <div className="text-[10px] text-muted-foreground truncate mt-1">
                      {k.sub}
                    </div>
                  ) : null}
                </div>

                <div className={cn("border px-2 py-1 text-[10px] inline-flex items-center gap-1", toneCls(k.tone))}>
                  <Icon className="w-3 h-3" />
                  {k.tone === "ok"
                    ? "OK"
                    : k.tone === "warn"
                    ? "Watch"
                    : k.tone === "bad"
                    ? "Risk"
                    : "Live"}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
