// peoplehr/recruitment/dashboard/RecruitmentOnboardingRecentActivity.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { GitCommit, User, SquareArrowOutUpRight } from "lucide-react";

type Act = {
  id: string;
  when: string;
  what: string;
  who: string;
  href: string;
};

export default function RecruitmentOnboardingRecentActivity({
  onOpen,
  className,
}: {
  onOpen?: (payload: { title: string; subtitle?: string }) => void;
  className?: string;
}) {
  const rows = useMemo<Act[]>(
    () => [
      { id: "a1", when: "Today 10:20", what: "Exception request created for ONB-2025-0018", who: "HR Ops", href: "/peoplehr/recruitment/onboarding/approvalsexceptions" },
      { id: "a2", when: "Today 09:10", what: "Interview feedback submitted (Round 2)", who: "Panel", href: "/peoplehr/recruitment/recruitment/interviewsfeedback" },
      { id: "a3", when: "Yesterday 17:45", what: "Offer drafted for Neha Verma", who: "Recruiter A", href: "/peoplehr/recruitment/recruitment/offermanagement" },
      { id: "a4", when: "Yesterday 12:05", what: "Pre-joining checklist assigned (PJC-0011)", who: "HR Ops", href: "/peoplehr/recruitment/recruitment/prejoiningchecklist" },
      { id: "a5", when: "2 days ago", what: "Onboarding case moved to Induction", who: "HRBP", href: "/peoplehr/recruitment/onboarding/onboardingcases" },
    ],
    []
  );

  return (
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col rounded-none", className)}>
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">Recent Activity</div>
        <div className="text-[12px] text-muted-foreground">Last updates across pipeline</div>
      </div>

      <div className="p-3 overflow-auto">
        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.id} className="border bg-[hsl(var(--background))] p-2 rounded-none">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12px] text-muted-foreground">{r.when}</div>
                  <div className="text-[12px] font-semibold">{r.what}</div>
                  <div className="mt-1 text-[12px] text-muted-foreground inline-flex items-center gap-1">
                    <User className="w-4 h-4" /> {r.who}
                  </div>
                </div>

                <a href={r.href} className="inline-flex" title="Open">
                  <button
                    type="button"
                    className="border px-2 py-2 text-[12px] rounded-none hover:border-[hsl(var(--primary))]"
                    onClick={() => onOpen?.({ title: r.what, subtitle: `${r.when} • ${r.who}` })}
                  >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                  </button>
                </a>
              </div>

              <div className="mt-2 text-[12px] text-muted-foreground inline-flex items-center gap-1">
                <GitCommit className="w-4 h-4" /> Recorded event (dummy)
              </div>
            </div>
          ))}
          {!rows.length ? <div className="text-[12px] text-muted-foreground">No activity.</div> : null}
        </div>
      </div>
    </div>
  );
}
