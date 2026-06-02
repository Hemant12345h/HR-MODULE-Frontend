// peoplehr/recruitment/dashboard/recruitmentdb/RecruitmentOnboardingPipelineFull.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import SmartDrawer from "@/compos/other/SmartDrawer";
import {
  ArrowRight,
  Briefcase,
  ClipboardList,
  Users,
  CalendarClock,
  FileText,
  BadgeCheck,
  ShieldAlert,
  GitMerge,
  AlertTriangle,
  SquareArrowOutUpRight,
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

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border p-2 bg-[hsl(var(--card))] rounded-none">
      <div className="text-[12px] text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}

export default function RecruitmentOnboardingPipelineFull({
  onOpenDetail,
}: {
  onOpenDetail?: (payload: { title: string; subtitle?: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Stage | null>(null);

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

  const bottlenecks = useMemo(() => {
    const score = (s: Stage) => s.overdue * 10 + Math.max(0, s.avgAgeDays - s.slaDays) * 8;
    return [...stages].sort((a, b) => score(b) - score(a)).slice(0, 3);
  }, [stages]);

  const openStage = (s: Stage) => {
    setActive(s);
    setOpen(true);
    onOpenDetail?.({
      title: s.title,
      subtitle: `Total ${s.total} • Today ${s.today} • Overdue ${s.overdue} • Avg ${s.avgAgeDays}d • SLA ${s.slaDays}d`,
    });
  };

  return (
    <div className="w-full">
      <div className="border bg-[hsl(var(--card))] rounded-none">
        <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold">Recruitment → Onboarding Pipeline</div>
            <div className="text-[12px] text-muted-foreground">2 rows layout (4 + 4) • click any stage</div>
          </div>

          <div className="text-[12px] text-muted-foreground">
            Bottlenecks:{" "}
            <span className="text-foreground font-medium">{bottlenecks.map((b) => b.key).join(", ")}</span>
          </div>
        </div>

        <div className="p-3">
          {/* ✅ 2 rows: 4 + 4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {stages.map((s) => {
              const Icon = s.icon;
              const tone = calcTone(s);

              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => openStage(s)}
                  className={cn(
                    "border p-2 text-left transition-colors rounded-none",
                    "bg-[hsl(var(--background))] hover:border-[hsl(var(--primary))]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold truncate">{s.title}</div>
                      <div className="text-[12px] text-muted-foreground truncate">{s.subtitle}</div>
                    </div>
                    <div className="border p-1.5 rounded-none">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-1 text-[12px]">
                    <div className="border p-1.5 rounded-none">
                      <div className="text-muted-foreground">Total</div>
                      <div className="font-semibold">{s.total}</div>
                    </div>
                    <div className="border p-1.5 rounded-none">
                      <div className="text-muted-foreground">Today</div>
                      <div className="font-semibold">{s.today}</div>
                    </div>
                    <div className="border p-1.5 rounded-none">
                      <div className="text-muted-foreground">Overdue</div>
                      <div className="font-semibold">{s.overdue}</div>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className={cn("text-[12px] border px-2 py-1 rounded-none", toneBadge(tone))}>
                      {tone === "ok" ? "On track" : tone === "warn" ? "Watch" : "Risk"}
                    </span>
                    <span className="text-[12px] text-muted-foreground">SLA {s.slaDays}d</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* bottlenecks row */}
          <div className="mt-3 border rounded-none">
            <div className="px-2 py-2 border-b text-[12px] text-muted-foreground flex justify-between">
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Bottlenecks (Top 3)
              </span>
              <span className="text-[12px]">overdue + SLA drift</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 p-2">
              {bottlenecks.map((s) => {
                const tone = calcTone(s);
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => openStage(s)}
                    className="border p-2 text-left bg-[hsl(var(--background))] hover:border-[hsl(var(--primary))] transition-colors rounded-none"
                  >
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold truncate">{s.title}</div>
                        <div className="text-[12px] text-muted-foreground truncate">
                          Overdue {s.overdue} • Avg {s.avgAgeDays}d • SLA {s.slaDays}d
                        </div>
                      </div>
                      <span className={cn("text-[12px] border px-2 py-1 rounded-none", toneBadge(tone))}>
                        {tone === "ok" ? "OK" : tone === "warn" ? "Watch" : "Risk"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* stage drawer */}
      <SmartDrawer
        open={open}
        onOpenChange={setOpen}
        width={900}
        title={active ? `${active.key} • ${active.title}` : "Stage details"}
        subtitle={
          active
            ? `Total ${active.total} • Today ${active.today} • Overdue ${active.overdue} • Avg ${active.avgAgeDays}d • SLA ${active.slaDays}d`
            : ""
        }
        footer={
          active ? (
            <div className="w-full flex items-center justify-between gap-2">
              <div className="text-[12px] text-muted-foreground truncate">Dummy details • connect real drilldown later</div>
              <a href={active.href} className="inline-flex">
                <Button className="rounded-none h-8 text-[12px]">
                  Open <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
                </Button>
              </a>
            </div>
          ) : null
        }
      >
        {active ? (
          <div className="space-y-3 text-[12px]">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
              <Stat label="Total" value={active.total} />
              <Stat label="Today" value={active.today} />
              <Stat label="Overdue" value={active.overdue} />
              <Stat label="Avg age" value={`${active.avgAgeDays}d`} />
              <Stat label="SLA" value={`${active.slaDays}d`} />
            </div>

            <div className="border p-3 bg-[hsl(var(--card))] rounded-none">
              <div className="text-xs font-semibold">Suggested drilldown (later)</div>
              <div className="mt-2 text-[12px] text-muted-foreground space-y-1">
                <div>• List: items in this stage (filtered)</div>
                <div>• Groups: overdue / due today / due this week</div>
                <div>• Actions: assign, escalate, approve, move stage</div>
              </div>
            </div>
          </div>
        ) : null}
      </SmartDrawer>
    </div>
  );
}
