// peoplehr/recruitment/dashboard/RecruitmentOnboardingPipeline.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import SmartDrawer from "@/compos/other/SmartDrawer";
import {
  Briefcase,
  ClipboardList,
  Users,
  CalendarClock,
  FileText,
  BadgeCheck,
  ShieldAlert,
  GitMerge,
  SquareArrowOutUpRight,
  AlertTriangle,
} from "lucide-react";

type Tone = "ok" | "warn" | "bad" | "info";

type Stage = {
  key: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;

  total: number;
  today: number;
  overdue: number;
  avgAgeDays: number;
  slaDays: number;
};

function toneBadge(t: Tone) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

function calcTone(s: Stage): Tone {
  if (s.overdue >= 6 || s.avgAgeDays > s.slaDays * 1.25) return "bad";
  if (s.overdue >= 2 || s.avgAgeDays > s.slaDays) return "warn";
  return "ok";
}

export default function RecruitmentOnboardingPipeline({
  onOpenDetail,
}: {
  onOpenDetail?: (payload: { title: string; subtitle?: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeStage, setActiveStage] = useState<Stage | null>(null);

  // kept for bottleneck calc + drawer open
  const stages = useMemo<Stage[]>(
    () => [
      {
        key: "MP",
        title: "Manpower Planning",
        subtitle: "Demand + approvals",
        icon: ClipboardList,
        href: "/peoplehr/recruitment/recruitment/manpowerplanning",
        total: 12,
        today: 1,
        overdue: 2,
        avgAgeDays: 6.1,
        slaDays: 5,
      },
      {
        key: "JR",
        title: "Job Requisitions",
        subtitle: "Open + publish",
        icon: Briefcase,
        href: "/peoplehr/recruitment/recruitment/jobrequisitions",
        total: 34,
        today: 6,
        overdue: 5,
        avgAgeDays: 4.2,
        slaDays: 3,
      },
      {
        key: "AT",
        title: "Applicant Tracking",
        subtitle: "Screening pipeline",
        icon: Users,
        href: "/peoplehr/recruitment/recruitment/applicanttracking",
        total: 128,
        today: 14,
        overdue: 7,
        avgAgeDays: 5.0,
        slaDays: 5,
      },
      {
        key: "IF",
        title: "Interviews & Feedback",
        subtitle: "Schedule + evaluate",
        icon: CalendarClock,
        href: "/peoplehr/recruitment/recruitment/interviewsfeedback",
        total: 28,
        today: 9,
        overdue: 3,
        avgAgeDays: 3.1,
        slaDays: 3,
      },
      {
        key: "OM",
        title: "Offer Management",
        subtitle: "Approve + release",
        icon: FileText,
        href: "/peoplehr/recruitment/recruitment/offermanagement",
        total: 11,
        today: 2,
        overdue: 4,
        avgAgeDays: 4.8,
        slaDays: 3,
      },
      {
        key: "PJC",
        title: "Pre-Joining Checklist",
        subtitle: "Docs readiness",
        icon: BadgeCheck,
        href: "/peoplehr/recruitment/recruitment/prejoiningchecklist",
        total: 7,
        today: 1,
        overdue: 2,
        avgAgeDays: 2.6,
        slaDays: 2,
      },
      {
        key: "OC",
        title: "Onboarding Cases",
        subtitle: "Execution tracker",
        icon: GitMerge,
        href: "/peoplehr/recruitment/onboarding/onboardingcases",
        total: 16,
        today: 3,
        overdue: 3,
        avgAgeDays: 8.4,
        slaDays: 7,
      },
      {
        key: "OW",
        title: "Onboarding Workspace",
        subtitle: "Worklist + tasks",
        icon: ClipboardList,
        href: "/peoplehr/recruitment/onboarding/onboardingworkspace",
        total: 10,
        today: 4,
        overdue: 2,
        avgAgeDays: 3.4,
        slaDays: 3,
      },
      {
        key: "AE",
        title: "Approvals & Exceptions",
        subtitle: "Exceptions queue",
        icon: ShieldAlert,
        href: "/peoplehr/recruitment/onboarding/approvalsexceptions",
        total: 5,
        today: 1,
        overdue: 2,
        avgAgeDays: 2.9,
        slaDays: 2,
      },
    ],
    []
  );

  const summary = useMemo(() => {
    const total = stages.reduce((a, s) => a + (s.total || 0), 0);
    const overdue = stages.reduce((a, s) => a + (s.overdue || 0), 0);
    const today = stages.reduce((a, s) => a + (s.today || 0), 0);
    const risk = stages.filter((s) => calcTone(s) === "bad").length;
    return { total, overdue, today, risk };
  }, [stages]);

  const bottlenecks = useMemo(() => {
    const scored = stages
      .map((s) => ({
        s,
        score: s.overdue * 10 + Math.max(0, s.avgAgeDays - s.slaDays) * 8,
      }))
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((x) => x.s);
  }, [stages]);

  const openStage = (s: Stage) => {
    setActiveStage(s);
    setOpen(true);
    onOpenDetail?.({
      title: s.title,
      subtitle: `Total ${s.total} • Today ${s.today} • Overdue ${s.overdue} • Avg ${s.avgAgeDays}d • SLA ${s.slaDays}d`,
    });
  };

  return (
    <div className="w-full">
      {/* ✅ Pipeline removed. Only summary + bottlenecks */}
      <div className="border bg-[hsl(var(--background))] rounded-none">
        <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold">Recruitment → Onboarding Health</div>
            <div className="text-[12px] text-muted-foreground">Bottlenecks + drilldown</div>
          </div>

          <div className="text-[12px] text-muted-foreground flex gap-3 flex-wrap justify-end">
            <span>
              Total: <span className="text-foreground font-medium">{summary.total}</span>
            </span>
            <span>
              Today: <span className="text-foreground font-medium">{summary.today}</span>
            </span>
            <span>
              Overdue: <span className="text-foreground font-medium">{summary.overdue}</span>
            </span>
            <span>
              Risk stages: <span className="text-foreground font-medium">{summary.risk}</span>
            </span>
          </div>
        </div>

        {/* bottlenecks */}
        <div className="px-2 py-2 border-b text-[12px] text-muted-foreground flex justify-between">
          <span className="inline-flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" /> Bottlenecks (Top 3)
          </span>
          <span className="text-[12px]">overdue + SLA drift</span>
        </div>
      </div>

      {/* drawer */}
      <SmartDrawer
        open={open}
        onOpenChange={setOpen}
        width={900}
        title={activeStage ? `${activeStage.key} • ${activeStage.title}` : "Stage details"}
        subtitle={
          activeStage
            ? `Total ${activeStage.total} • Today ${activeStage.today} • Overdue ${activeStage.overdue} • Avg ${activeStage.avgAgeDays}d • SLA ${activeStage.slaDays}d`
            : ""
        }
        footer={
          activeStage ? (
            <div className="w-full flex justify-between items-center gap-2 text-[12px]">
              <span className="text-muted-foreground truncate">Dummy details • connect real stage drilldown later</span>
              <a href={activeStage.href} className="inline-flex">
                <Button className="rounded-none h-8 text-[12px]">
                  Open <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
                </Button>
              </a>
            </div>
          ) : null
        }
      >
        {activeStage ? (
          <div className="space-y-3 text-[12px]">
            <div className="border p-3 bg-[hsl(var(--card))] rounded-none">
              <div className="text-xs font-semibold">Suggested drilldown</div>
              <div className="mt-2 text-[12px] text-muted-foreground space-y-1">
                <div>• List: items in this stage (filtered)</div>
                <div>• Group: overdue / due today / due this week</div>
                <div>• Actions: assign, escalate, approve, move stage</div>
              </div>
            </div>
          </div>
        ) : null}
      </SmartDrawer>
    </div>
  );
}
