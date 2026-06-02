// peoplehr/recruitment/dashboard/RecruitmentOnboardingInsightsTabs.tsx
"use client";

import React, { useMemo, useState } from "react";
import SimpleTabs from "@/compos/other/SimpleTabs";
import { cn } from "@/lib/utils";
import { useChartTheme } from "@/utils/useChartTheme";

import {
  Chart as ChartJS,
  BarElement,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";

import RecruitmentOnboardingPipeline from "./RecruitmentOnboardingPipeline";

ChartJS.register(BarElement, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler, Legend);

function Shell({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col rounded-none", className)}>
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">{title}</div>
        {subtitle ? <div className="text-[12px] text-muted-foreground">{subtitle}</div> : null}
      </div>
      <div className="p-3 flex-1 min-h-0">{children}</div>
    </div>
  );
}

export default function RecruitmentOnboardingInsightsTabs({
  className,
  onOpenDetail,
}: {
  className?: string;
  onOpenDetail?: (payload: { title: string; subtitle?: string }) => void;
}) {
  const colors = useChartTheme();
  const [active, setActive] = useState(0);

  const common = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: colors.text }, grid: { color: colors.grid } },
        y: { ticks: { color: colors.text }, grid: { color: colors.grid } },
      },
      plugins: {
        legend: { labels: { color: colors.text } },
        tooltip: { backgroundColor: colors.muted, titleColor: colors.text, bodyColor: colors.text },
      },
    }),
    [colors]
  );

  const funnel = useMemo(
    () => ({
      labels: ["Open Reqs", "Applicants", "Shortlisted", "Interviews", "Offers", "Joining"],
      datasets: [
        {
          label: "Count",
          data: [34, 128, 58, 28, 11, 7],
          backgroundColor: colors.primary.replace(")", " / 0.35)"),
          borderColor: colors.primary,
          borderWidth: 2,
        },
      ],
    }),
    [colors]
  );

  const joiningTrend = useMemo(
    () => ({
      labels: ["Aug", "Sep", "Oct", "Nov", "Dec"],
      datasets: [
        {
          label: "Joinings",
          data: [6, 8, 5, 9, 7],
          borderColor: colors.primary,
          backgroundColor: colors.primary.replace(")", " / 0.18)"),
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointBorderColor: colors.text,
          pointBackgroundColor: colors.muted,
          pointRadius: 3,
        },
      ],
    }),
    [colors]
  );

  const onboardingHealth = useMemo(
    () => [
      { k: "Pre-Join Pending", v: 7, hint: "Docs + verification" },
      { k: "Joining Day Pending", v: 4, hint: "ID, access, induction" },
      { k: "Induction Pending", v: 5, hint: "Sessions + handover" },
      { k: "Probation Pending", v: 12, hint: "Review + confirm" },
      { k: "Exceptions Pending", v: 5, hint: "Approvals queue" },
    ],
    []
  );

  const funnelTab = (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 h-full">
      <Shell title="Pipeline Timeline" subtitle="Click stages to open details" className="xl:col-span-2">
        <RecruitmentOnboardingPipeline onOpenDetail={onOpenDetail} />
      </Shell>

      <Shell title="Hiring Funnel" subtitle="Counts by stage">
        <div className="h-[240px]" onDoubleClick={() => onOpenDetail?.({ title: "Hiring Funnel", subtitle: "Counts by stage" })}>
          <Bar data={funnel} options={common as any} />
        </div>
      </Shell>

      <Shell title="Joining Trend" subtitle="Joinings (last 5 months)">
        <div className="h-[240px]" onDoubleClick={() => onOpenDetail?.({ title: "Joining Trend", subtitle: "Last 5 months" })}>
          <Line data={joiningTrend} options={common as any} />
        </div>
      </Shell>
    </div>
  );

  const onboardingTab = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-full">
      <Shell title="Onboarding Health" subtitle="Work-in-progress by phase" className="md:col-span-2">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
          {onboardingHealth.map((x) => (
            <button
              key={x.k}
              type="button"
              onClick={() => onOpenDetail?.({ title: x.k, subtitle: `${x.v} pending • ${x.hint}` })}
              className="border p-2 bg-[hsl(var(--background))] hover:border-[hsl(var(--primary))] text-left rounded-none"
            >
              <div className="text-[12px] text-muted-foreground truncate">{x.k}</div>
              <div className="text-lg font-semibold leading-tight">{x.v}</div>
              <div className="text-[12px] text-muted-foreground truncate">{x.hint}</div>
            </button>
          ))}
        </div>
      </Shell>

      <Shell title="Notes" subtitle="What this dashboard should answer">
        <ul className="list-disc pl-5 text-[12px] text-muted-foreground space-y-1">
          <li>Where are we stuck (SLA / approvals)?</li>
          <li>How many candidates are near offer/joining?</li>
          <li>Which onboarding cases are at risk?</li>
          <li>What exceptions are driving delays?</li>
        </ul>
      </Shell>

      <Shell title="Quick Drilldowns" subtitle="Double click any KPI / stage">
        <div className="text-[12px] text-muted-foreground">
          Wire API later: reqId, candidateId, caseId, approvalId.
        </div>
      </Shell>
    </div>
  );

  const tabs = [
    { title: "Pipeline", content: funnelTab, showDot: true },
    { title: "Onboarding", content: onboardingTab, showDot: true },
  ];

  return (
    <div className={cn("w-full h-full", className)}>
      <SimpleTabs tabs={tabs} activeIndex={active} onTabChange={(i) => setActive(i)} distributeTab className="h-full" />
    </div>
  );
}
