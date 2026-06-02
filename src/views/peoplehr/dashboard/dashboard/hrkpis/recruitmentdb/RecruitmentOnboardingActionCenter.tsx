// peoplehr/recruitment/dashboard/RecruitmentOnboardingActionCenter.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SquareArrowOutUpRight, ShieldAlert, FileText, CalendarClock, ClipboardList } from "lucide-react";

type Action = {
  title: string;
  sub: string;
  count: number;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "ok" | "warn" | "bad" | "info";
};

function toneCls(t?: Action["tone"]) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

export default function RecruitmentOnboardingActionCenter({
  onOpen,
  className,
}: {
  onOpen?: (payload: { title: string; subtitle?: string }) => void;
  className?: string;
}) {
  const actions = useMemo<Action[]>(
    () => [
      {
        title: "Pending Exceptions",
        sub: "Approve / Reject",
        count: 5,
        href: "/peoplehr/recruitment/onboarding/approvalsexceptions",
        icon: ShieldAlert,
        tone: "bad",
      },
      {
        title: "Offers Pending",
        sub: "Approval required",
        count: 11,
        href: "/peoplehr/recruitment/recruitment/offermanagement",
        icon: FileText,
        tone: "warn",
      },
      {
        title: "Interviews Today",
        sub: "Schedule + feedback",
        count: 9,
        href: "/peoplehr/recruitment/recruitment/interviewsfeedback",
        icon: CalendarClock,
        tone: "ok",
      },
      {
        title: "Onboarding Worklist",
        sub: "Tasks to complete",
        count: 10,
        href: "/peoplehr/recruitment/onboarding/onboardingworkspace",
        icon: ClipboardList,
        tone: "info",
      },
    ],
    []
  );

  return (
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col rounded-none", className)}>
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">Action Center</div>
        <div className="text-[12px] text-muted-foreground">Do now</div>
      </div>

      <div className="p-3 grid grid-cols-1 gap-2">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <div key={a.title} className="border bg-[hsl(var(--background))] p-2 rounded-none">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold truncate">{a.title}</div>
                  <div className="text-[12px] text-muted-foreground truncate">{a.sub}</div>
                </div>
                <span className={cn("border px-2 py-1 text-[12px] inline-flex items-center gap-1 rounded-none", toneCls(a.tone))}>
                  <Icon className="w-4 h-4" />
                  {a.count}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  className="rounded-none h-8 text-[12px]"
                  onClick={() => onOpen?.({ title: a.title, subtitle: `${a.count} items • ${a.sub}` })}
                >
                  View list
                </Button>
                <a href={a.href} className="inline-flex" title="Open page">
                  <Button variant="outline" className="rounded-none h-8 text-[12px]">
                    Open <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
