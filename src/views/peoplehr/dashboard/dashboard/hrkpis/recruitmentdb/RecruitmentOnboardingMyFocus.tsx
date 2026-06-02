// peoplehr/recruitment/dashboard/RecruitmentOnboardingMyFocus.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { SquareArrowOutUpRight, Clock4, User, FileText, ShieldAlert } from "lucide-react";

type FocusItem = {
  id: string;
  title: string;
  sub: string;
  owner: string;
  due: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "ok" | "warn" | "bad";
};

function toneCls(t?: FocusItem["tone"]) {
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
}

export default function RecruitmentOnboardingMyFocus({
  onOpen,
  className,
}: {
  onOpen?: (payload: { title: string; subtitle?: string }) => void;
  className?: string;
}) {
  const rows = useMemo<FocusItem[]>(
    () => [
      {
        id: "f1",
        title: "Approve offer: AARAV (PJC-0007)",
        sub: "Offer pending approval",
        owner: "Me",
        due: "Today",
        href: "/peoplehr/recruitment/recruitment/offermanagement",
        icon: FileText,
        tone: "warn",
      },
      {
        id: "f2",
        title: "Exception: joining without originals",
        sub: "Awaiting decision",
        owner: "Me",
        due: "Today",
        href: "/peoplehr/recruitment/onboarding/approvalsexceptions",
        icon: ShieldAlert,
        tone: "bad",
      },
      {
        id: "f3",
        title: "Onboarding case: ONB-2025-0031",
        sub: "Complete joining-day tasks",
        owner: "HR Ops",
        due: "Tomorrow",
        href: "/peoplehr/recruitment/onboarding/onboardingworkspace",
        icon: Clock4,
        tone: "warn",
      },
    ],
    []
  );

  return (
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col rounded-none", className)}>
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">My Focus</div>
        <div className="text-[12px] text-muted-foreground">Items you should touch next</div>
      </div>

      <div className="p-3 overflow-auto">
        <div className="space-y-2">
          {rows.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.id} className="border bg-[hsl(var(--background))] p-2 rounded-none">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold truncate">{r.title}</div>
                    <div className="text-[12px] text-muted-foreground truncate">{r.sub}</div>

                    <div className="mt-2 flex items-center gap-2 text-[12px] text-muted-foreground flex-wrap">
                      <span className="border px-2 py-1 rounded-none inline-flex items-center gap-1">
                        <User className="w-4 h-4" /> {r.owner}
                      </span>
                      <span className={cn("border px-2 py-1 rounded-none inline-flex items-center gap-1", toneCls(r.tone))}>
                        <Icon className="w-4 h-4" /> Due: {r.due}
                      </span>
                    </div>
                  </div>

                  <a href={r.href} className="inline-flex" title="Open">
                    <button
                      type="button"
                      className="border px-2 py-2 text-[12px] rounded-none hover:border-[hsl(var(--primary))]"
                      onClick={() => onOpen?.({ title: r.title, subtitle: `${r.sub} • Due ${r.due}` })}
                    >
                      <SquareArrowOutUpRight className="w-4 h-4" />
                    </button>
                  </a>
                </div>
              </div>
            );
          })}
          {!rows.length ? <div className="text-[12px] text-muted-foreground">No focus items.</div> : null}
        </div>
      </div>
    </div>
  );
}
