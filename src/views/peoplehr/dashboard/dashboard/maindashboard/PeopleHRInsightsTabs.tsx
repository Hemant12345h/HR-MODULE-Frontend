"use client";

import React, { useMemo, useState } from "react";
import SimpleTabs from "@/compos/other/SimpleTabs";
import { cn } from "@/lib/utils";
import { useChartTheme } from "@/utils/useChartTheme";

import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
  Legend,
  BarElement,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
  Legend,
  BarElement
);

function ChartShell({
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
    <div className={cn("border bg-[hsl(var(--card))] flex flex-col", className)}>
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">{title}</div>
        {subtitle ? (
          <div className="text-[10px] text-muted-foreground">{subtitle}</div>
        ) : null}
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

export default function PeopleHRInsightsTabs({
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
        tooltip: {
          backgroundColor: colors.muted,
          titleColor: colors.text,
          bodyColor: colors.text,
        },
      },
    }),
    [colors]
  );

  const headcountTrend = useMemo(
    () => ({
      labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep"],
      datasets: [
        {
          label: "Headcount",
          data: [1220, 1238, 1251, 1264, 1272, 1284],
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

  const attrition = useMemo(
    () => ({
      labels: ["Apr", "May", "Jun", "Jul", "Aug", "Sep"],
      datasets: [
        {
          label: "Attrition %",
          data: [1.1, 1.4, 1.0, 1.6, 1.2, 1.3],
          backgroundColor: colors.primary.replace(")", " / 0.35)"),
          borderColor: colors.primary,
          borderWidth: 2,
        },
      ],
    }),
    [colors]
  );

  const hiringFunnel = useMemo(
    () => [
      { stage: "Open Reqs", v: 34 },
      { stage: "Screening", v: 71 },
      { stage: "Interviews", v: 28 },
      { stage: "Offers", v: 11 },
      { stage: "Joining", v: 7 },
    ],
    []
  );

  const attendance = useMemo(
    () => [
      { dept: "Operations", present: "93%", late: "4%", absent: "3%" },
      { dept: "Finance", present: "97%", late: "2%", absent: "1%" },
      { dept: "HR", present: "98%", late: "1%", absent: "1%" },
      { dept: "IT", present: "96%", late: "2%", absent: "2%" },
      { dept: "Projects", present: "95%", late: "3%", absent: "2%" },
    ],
    []
  );

  const controls = useMemo(
    () => [
      { name: "Contract renewals due (30d)", count: 6, owner: "HR Ops" },
      { name: "ID / Visa expiry due (45d)", count: 3, owner: "Compliance" },
      { name: "Probation confirmations pending", count: 12, owner: "HRBP" },
      { name: "Payroll inputs missing", count: 5, owner: "Payroll" },
    ],
    []
  );

  const workforceTab = (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
      <ChartShell
        title="Workforce Trend"
        subtitle="Headcount movement (last 6 months)"
      >
        <div className="h-[260px]" onDoubleClick={() => onOpenDetail?.({ title: "Workforce Trend", subtitle: "Headcount movement" })}>
          <Line data={headcountTrend} options={common as any} />
        </div>
      </ChartShell>

      <ChartShell
        title="Attrition"
        subtitle="Monthly attrition (percentage)"
      >
        <div className="h-[260px]" onDoubleClick={() => onOpenDetail?.({ title: "Attrition", subtitle: "Monthly attrition %" })}>
          <Bar data={attrition} options={common as any} />
        </div>
      </ChartShell>

      <ChartShell
        title="Hiring Funnel"
        subtitle="Reqs → Candidates → Joining"
        className="xl:col-span-2"
      >
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
          {hiringFunnel.map((x) => (
            <div key={x.stage} className="border p-2 bg-[hsl(var(--card))]">
              <div className="text-[10px] text-muted-foreground truncate">{x.stage}</div>
              <div className="text-base font-semibold">{x.v}</div>
            </div>
          ))}
        </div>
      </ChartShell>
    </div>
  );

  const attendanceTab = (
    <div className="border bg-[hsl(var(--card))]">
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">Attendance Snapshot</div>
        <div className="text-[10px] text-muted-foreground">
          Present • Late • Absent (by department)
        </div>
      </div>
      <div className="p-3 overflow-auto">
        <table className="w-full text-[11px]">
          <thead className="sticky top-0 bg-[hsl(var(--card))] border-b">
            <tr className="text-left">
              <th className="p-2 border-r">Dept</th>
              <th className="p-2 border-r">Present</th>
              <th className="p-2 border-r">Late</th>
              <th className="p-2">Absent</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((r) => (
              <tr key={r.dept} className="border-b">
                <td className="p-2 border-r">{r.dept}</td>
                <td className="p-2 border-r">{r.present}</td>
                <td className="p-2 border-r">{r.late}</td>
                <td className="p-2">{r.absent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const controlsTab = (
    <div className="border bg-[hsl(var(--card))]">
      <div className="px-3 py-2 border-b">
        <div className="text-xs font-semibold">HR Controls</div>
        <div className="text-[10px] text-muted-foreground">
          Renewals • expiries • confirmations • payroll readiness
        </div>
      </div>
      <div className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {controls.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => onOpenDetail?.({ title: c.name, subtitle: `Owner: ${c.owner}` })}
              className="border p-2 text-left hover:border-[hsl(var(--primary))] transition-colors"
            >
              <div className="text-[11px] font-semibold">{c.name}</div>
              <div className="text-[10px] text-muted-foreground mt-1">
                Count: <span className="font-medium">{c.count}</span> • Owner: {c.owner}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const tabs = [
    { title: "Workforce", content: workforceTab, showDot: true },
    { title: "Attendance", content: attendanceTab, showDot: false },
    { title: "Controls", content: controlsTab, showDot: true },
  ];

  return (
    <div className={cn("w-full h-full", className)}>
      <SimpleTabs
        tabs={tabs}
        activeIndex={active}
        onTabChange={(i) => setActive(i)}
        distributeTab
        className="h-full"
      />
    </div>
  );
}
