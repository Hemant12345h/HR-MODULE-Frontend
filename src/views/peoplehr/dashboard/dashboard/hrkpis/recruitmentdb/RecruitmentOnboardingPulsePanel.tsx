// peoplehr/recruitment/dashboard/RecruitmentOnboardingPulsePanel.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  ClipboardList,
  Users,
  CalendarClock,
  BadgeCheck,
  FileText,
  ShieldAlert,
  Briefcase,
  GitMerge,
} from "lucide-react";

export type RoKpi = {
  key: string;
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "ok" | "warn" | "bad" | "info";
};

function toneCls(t?: RoKpi["tone"]) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

export default function RecruitmentOnboardingPulsePanel({
  onPick,
  className,
}: {
  onPick?: (k: RoKpi) => void;
  className?: string;
}) {
  const kpis = useMemo<RoKpi[]>(
    () => [
      { key: "req_open", label: "Open Requisitions", value: 34, sub: "Across all BUs", icon: Briefcase, tone: "info" },
      { key: "cand_active", label: "Active Candidates", value: 128, sub: "In pipeline", icon: Users, tone: "info" },
      { key: "intv_today", label: "Interviews Today", value: 9, sub: "Scheduled", icon: CalendarClock, tone: "ok" },
      { key: "offers_pending", label: "Offers Pending", value: 11, sub: "Awaiting approval", icon: FileText, tone: "warn" },
      { key: "prejoin_due", label: "Pre-Join Due", value: 7, sub: "Next 7 days", icon: ClipboardList, tone: "warn" },
      { key: "onb_active", label: "Active Onboarding Cases", value: 16, sub: "In progress", icon: GitMerge, tone: "info" },
      { key: "exceptions", label: "Approvals / Exceptions", value: 5, sub: "Pending", icon: ShieldAlert, tone: "bad" },
      { key: "closed", label: "Closed This Month", value: 22, sub: "Joined + confirmed", icon: BadgeCheck, tone: "ok" },
    ],
    []
  );

  return (
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col rounded-none", className)}>
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">Pulse</div>
        <div className="text-[12px] text-muted-foreground">Hiring + onboarding health</div>
      </div>

      <div className="p-3 grid grid-cols-1 gap-2">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => onPick?.(k)}
              className={cn(
                "border p-2 text-left bg-[hsl(var(--background))] hover:border-[hsl(var(--primary))] transition-colors rounded-none"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12px] text-muted-foreground">{k.label}</div>
                  <div className="text-lg font-semibold leading-tight">{k.value}</div>
                  {k.sub ? <div className="text-[12px] text-muted-foreground truncate">{k.sub}</div> : null}
                </div>
                <span className={cn("border px-2 py-1 text-[12px] inline-flex items-center gap-1 rounded-none", toneCls(k.tone))}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
