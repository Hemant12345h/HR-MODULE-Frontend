"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import MyActivityTimeline from "./MyActivityTimeline";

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
import { useChartTheme } from "@/utils/useChartTheme";

import {
  CalendarDays,
  Cake,
  Gift,
  Wallet,
  Clock4,
  ClipboardCheck,
  Users,
  FileText,
  SquareArrowOutUpRight,
  HandCoins,
  AlertTriangle,
  Plane,
  PenSquare,
  Bell,
} from "lucide-react";

ChartJS.register(
  BarElement,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Filler,
  Legend
);

const PROFILE_IMG = "/assets/profile.jpeg"; // ✅ hrm-frontend/public/assets/profile.jpeg

type Tone = "ok" | "warn" | "bad" | "info";

function toneBadge(t: Tone) {
  if (t === "ok")
    return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (t === "warn")
    return "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad")
    return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

function Shell({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("border bg-[hsl(var(--card))] flex flex-col", className)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">{title}</div>
          {subtitle ? (
            <div className="text-[10px] text-muted-foreground truncate">
              {subtitle}
            </div>
          ) : null}
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

function AvatarSquare({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2">
      <img
        src={PROFILE_IMG}
        alt={name}
        className="w-8 h-8 border object-cover"
      />
      <div className="min-w-0">
        <div className="text-[11px] font-semibold truncate">{name}</div>
        <div className="text-[10px] text-muted-foreground truncate">Online</div>
      </div>
    </div>
  );
}

function MiniStat({
  icon,
  label,
  value,
  tone = "info",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone?: Tone;
}) {
  const Icon = icon;
  return (
    <div className="border p-2 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="text-[10px] text-muted-foreground truncate">
          {label}
        </div>
        <div className="text-sm font-semibold leading-tight">{value}</div>
      </div>
      <span
        className={cn(
          "border px-2 py-1 text-[10px] inline-flex items-center gap-1",
          toneBadge(tone)
        )}
      >
        <Icon className="w-3 h-3" />
      </span>
    </div>
  );
}

function ActivityRow({
  title,
  sub,
  tone,
}: {
  title: string;
  sub: string;
  tone: Tone;
}) {
  return (
    <div className="border px-2 py-2 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold truncate">{title}</div>
        <div className="text-[10px] text-muted-foreground truncate">{sub}</div>
      </div>
      <span
        className={cn(
          "text-[10px] border px-1.5 py-[2px] whitespace-nowrap",
          toneBadge(tone)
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
  );
}

export default function UserDashboard() {
  const colors = useChartTheme();
  const [period, setPeriod] = useState<"14d" | "30d">("14d");

  // ----- Dummy data -----
  const me = {
    name: "Mady",
    role: "Software Developer",
    empId: "EMP-02481",
    dept: "IT",
    location: "Gurgaon",
    manager: "Team Lead",
  };

  const salary = {
    net: "₹ 1,45,200",
    ctc: "₹ 22.5 LPA",
    lastPaid: "05 Dec 2025",
    nextPay: "05 Jan 2026",
  };

  const leave = {
    casual: 6.0,
    sick: 4.5,
    earned: 10.0,
    usedThisYear: 8.0,
  };

  const appraisal = {
    cycle: "FY 2025",
    status: "Self review pending",
    progress: 62, // %
    due: "18 Dec 2025",
  };

  const events = [
    { type: "Birthday", who: "You", when: "21 Dec", icon: Cake },
    { type: "Work Anniversary", who: "You", when: "03 Jan", icon: Gift },
    { type: "Birthday", who: "Ravi", when: "27 Dec", icon: Cake },
    { type: "Anniversary", who: "Neha", when: "30 Dec", icon: Gift },
  ];

  const team = [
    { name: "Team Lead (Manager)" },
    { name: "Teammate A" },
    { name: "Teammate B" },
    { name: "Teammate C" },
  ];

  const activities = [
    { t: "Timesheet submitted", s: "Week 49 • 40h", tone: "ok" as Tone },
    {
      t: "Leave request",
      s: "Pending approval • 2 days",
      tone: "warn" as Tone,
    },
    {
      t: "Claim reimbursement",
      s: "Travel claim • Needs docs",
      tone: "warn" as Tone,
    },
    {
      t: "Policy acknowledgment",
      s: "Security policy • Due today",
      tone: "bad" as Tone,
    },
    { t: "Payslip available", s: "Dec 2025 • Download", tone: "info" as Tone },
  ];

  // Attendance chart (different UX: “strip chart”)
  const attendance = useMemo(() => {
    const labels =
      period === "14d"
        ? [
            "D1",
            "D2",
            "D3",
            "D4",
            "D5",
            "D6",
            "D7",
            "D8",
            "D9",
            "D10",
            "D11",
            "D12",
            "D13",
            "D14",
          ]
        : Array.from({ length: 30 }, (_, i) => `D${i + 1}`);

    // 1 = present, 0 = absent (dummy)
    const data =
      period === "14d"
        ? [1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1]
        : Array.from({ length: 30 }, (_, i) =>
            i % 7 === 5 || i % 7 === 6 ? 0 : 1
          );

    return {
      labels,
      datasets: [
        {
          label: "Presence",
          data,
          backgroundColor: colors.primary.replace(")", " / 0.35)"),
          borderColor: colors.primary,
          borderWidth: 2,
        },
      ],
    };
  }, [period, colors]);

  const attendanceOpts = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: colors.text }, grid: { color: colors.grid } },
        y: {
          ticks: {
            color: colors.text,
            callback: (v: any) =>
              Number(v) === 1 ? "P" : Number(v) === 0 ? "A" : "",
          },
          min: 0,
          max: 1,
          grid: { color: colors.grid },
        },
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

  const salaryTrend = useMemo(
    () => ({
      labels: ["Aug", "Sep", "Oct", "Nov", "Dec"],
      datasets: [
        {
          label: "Net Pay (₹k)",
          data: [138, 141, 140, 145, 145],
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

  const lineOpts = useMemo(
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

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
      {/* Header: different UX (toolbar-like) */}
      <div className="border-b px-3 py-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">My Space</div>
          <div className="text-[11px] text-muted-foreground truncate">
            Profile • Salary • Attendance • Team • Appraisal • Events
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <a href="/profile" className="inline-flex">
            <Button variant="outline" className="rounded-none h-8 text-[11px]">
              Edit Profile <PenSquare className="w-4 h-4 ml-2" />
            </Button>
          </a>
          <a href="/peoplehr/leaves/apply" className="inline-flex">
            <Button variant="outline" className="rounded-none h-8 text-[11px]">
              Apply Leave <Plane className="w-4 h-4 ml-2" />
            </Button>
          </a>
          <a href="/peoplehr/claims/new" className="inline-flex">
            <Button variant="outline" className="rounded-none h-8 text-[11px]">
              New Claim <HandCoins className="w-4 h-4 ml-2" />
            </Button>
          </a>
        </div>
      </div>

      {/* Body: asymmetric "personal cockpit" layout */}
      <div className="flex-1 min-h-0 overflow-auto p-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Left rail: Profile + Salary */}
          <div className="lg:col-span-3 space-y-3">
            <Shell
              title="Profile"
              subtitle={`${me.empId} • ${me.dept} • ${me.location}`}
              right={
                <a href="/profile" title="Open profile">
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-none h-7 w-7"
                  >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                  </Button>
                </a>
              }
            >
              <div className="flex items-center gap-3">
                <img
                  src={PROFILE_IMG}
                  alt="Profile"
                  className="w-14 h-14 border object-cover"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {me.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {me.role}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate mt-1">
                    Manager: <span className="font-medium">{me.manager}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2">
                <MiniStat
                  icon={Bell}
                  label="Notifications"
                  value="3 new"
                  tone="warn"
                />
                <MiniStat
                  icon={ClipboardCheck}
                  label="My Tasks"
                  value="5 pending"
                  tone="warn"
                />
              </div>
            </Shell>

            <Shell title="Salary" subtitle="Private payroll snapshot">
              <div className="grid grid-cols-1 gap-2">
                <MiniStat
                  icon={Wallet}
                  label="Net Pay (last)"
                  value={salary.net}
                  tone="info"
                />
                <div className="border p-2 text-[11px]">
                  <div className="text-[10px] text-muted-foreground">CTC</div>
                  <div className="font-semibold">{salary.ctc}</div>
                  <div className="mt-2 text-[10px] text-muted-foreground">
                    Last paid:{" "}
                    <span className="font-medium">{salary.lastPaid}</span>
                    <br />
                    Next pay:{" "}
                    <span className="font-medium">{salary.nextPay}</span>
                  </div>
                </div>

                <div className="border p-2">
                  <div className="text-[10px] text-muted-foreground">
                    Net pay trend
                  </div>
                  <div className="h-[160px] mt-2">
                    <Line data={salaryTrend} options={lineOpts as any} />
                  </div>
                </div>

                <div className="flex gap-2">
                  <a
                    href="/peoplehr/payroll/payslips"
                    className="inline-flex flex-1"
                  >
                    <Button
                      variant="outline"
                      className="rounded-none h-8 w-full text-[11px]"
                    >
                      Payslips <FileText className="w-4 h-4 ml-2" />
                    </Button>
                  </a>
                  <a
                    href="/peoplehr/payroll/ctc"
                    className="inline-flex flex-1"
                  >
                    <Button
                      variant="outline"
                      className="rounded-none h-8 w-full text-[11px]"
                    >
                      CTC <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
                    </Button>
                  </a>
                </div>
              </div>
            </Shell>
          </div>

          {/* Center: Attendance + Leave + Appraisal + Activity feed */}
          <div className="lg:col-span-6 space-y-3">
            <Shell
              title="Attendance"
              subtitle="Presence strip + quick view"
              right={
                <div className="flex items-center gap-2">
                  <Button
                    variant={period === "14d" ? "default" : "outline"}
                    className="rounded-none h-7 text-[11px]"
                    onClick={() => setPeriod("14d")}
                  >
                    14d
                  </Button>
                  <Button
                    variant={period === "30d" ? "default" : "outline"}
                    className="rounded-none h-7 text-[11px]"
                    onClick={() => setPeriod("30d")}
                  >
                    30d
                  </Button>
                  <a href="/peoplehr/attendance" title="Open attendance">
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-none h-7 w-7"
                    >
                      <SquareArrowOutUpRight className="w-4 h-4" />
                    </Button>
                  </a>
                </div>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <MiniStat
                  icon={Clock4}
                  label="Today"
                  value="Present"
                  tone="ok"
                />
                <MiniStat
                  icon={CalendarDays}
                  label="This month"
                  value="21/24 days"
                  tone="info"
                />
                <MiniStat
                  icon={AlertTriangle}
                  label="Late marks"
                  value="2"
                  tone="warn"
                />
              </div>

              <div className="border mt-2 p-2">
                <div className="text-[10px] text-muted-foreground">
                  Presence (1=Present, 0=Absent)
                </div>
                <div className="h-[170px] mt-2">
                  <Bar data={attendance} options={attendanceOpts as any} />
                </div>
              </div>
            </Shell>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              <Shell title="Leave Balance" subtitle="Your balances">
                <div className="space-y-2">
                  <div className="border p-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Casual</span>
                      <span className="font-semibold">
                        {leave.casual.toFixed(1)}
                      </span>
                    </div>
                    <Progress
                      value={(leave.casual / 12) * 100}
                      className="mt-2 rounded-none"
                    />
                  </div>

                  <div className="border p-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Sick</span>
                      <span className="font-semibold">
                        {leave.sick.toFixed(1)}
                      </span>
                    </div>
                    <Progress
                      value={(leave.sick / 12) * 100}
                      className="mt-2 rounded-none"
                    />
                  </div>

                  <div className="border p-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Earned</span>
                      <span className="font-semibold">
                        {leave.earned.toFixed(1)}
                      </span>
                    </div>
                    <Progress
                      value={(leave.earned / 24) * 100}
                      className="mt-2 rounded-none"
                    />
                  </div>

                  <div className="text-[10px] text-muted-foreground">
                    Used this year:{" "}
                    <span className="font-medium">
                      {leave.usedThisYear.toFixed(1)}
                    </span>
                  </div>

                  <a href="/peoplehr/leaves" className="inline-flex w-full">
                    <Button
                      variant="outline"
                      className="rounded-none h-8 w-full text-[11px]"
                    >
                      Open Leaves{" "}
                      <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
                    </Button>
                  </a>
                </div>
              </Shell>

              <Shell
                title="Appraisal"
                subtitle={`${appraisal.cycle} • due ${appraisal.due}`}
              >
                <div className="space-y-2">
                  <div className="border p-2 text-[11px] flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="text-[10px] text-muted-foreground">
                        Status
                      </div>
                      <div className="font-semibold truncate">
                        {appraisal.status}
                      </div>
                    </div>
                    <Badge
                      className={cn(
                        "rounded-none border",
                        toneBadge(appraisal.progress >= 70 ? "ok" : "warn")
                      )}
                    >
                      {appraisal.progress >= 70 ? "On track" : "Action"}
                    </Badge>
                  </div>

                  <div className="border p-2">
                    <div className="text-[10px] text-muted-foreground">
                      Progress
                    </div>
                    <div className="mt-2">
                      <Progress
                        value={appraisal.progress}
                        className="rounded-none"
                      />
                    </div>
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      {appraisal.progress}% complete
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a href="/peoplehr/appraisal/self" className="inline-flex">
                      <Button
                        variant="outline"
                        className="rounded-none h-8 w-full text-[11px]"
                      >
                        Self Review
                      </Button>
                    </a>
                    <a href="/peoplehr/appraisal" className="inline-flex">
                      <Button className="rounded-none h-8 w-full text-[11px]">
                        Open Cycle
                      </Button>
                    </a>
                  </div>
                </div>
              </Shell>
            </div>

            <MyActivityTimeline />
          </div>

          {/* Right: Team + Events + Useful links */}
          <div className="lg:col-span-3 space-y-3">
            <Shell
              title="My Team"
              subtitle="Leader + teammates"
              right={
                <a href="/peoplehr/team" title="Open team">
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-none h-7 w-7"
                  >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                  </Button>
                </a>
              }
            >
              <div className="space-y-2">
                <div className="border p-2 flex items-center justify-between">
                  <AvatarSquare name={team[0]!.name} />
                  <span
                    className={cn(
                      "text-[10px] border px-1.5 py-[2px]",
                      toneBadge("info")
                    )}
                  >
                    Lead
                  </span>
                </div>

                <div className="border p-2">
                  <div className="text-[10px] text-muted-foreground mb-2 inline-flex items-center gap-1">
                    <Users className="w-3 h-3" /> Members
                  </div>
                  <div className="space-y-2">
                    {team.slice(1).map((x) => (
                      <div key={x.name} className="border p-2">
                        <AvatarSquare name={x.name} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Shell>

            <Shell
              title="Birthdays & Anniversaries"
              subtitle="Upcoming in your circle"
            >
              <div className="space-y-2">
                {events.map((e, idx) => {
                  const Icon = e.icon;
                  return (
                    <div
                      key={idx}
                      className="border p-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="border p-1.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold truncate">
                            {e.type}: {e.who}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {e.when}
                          </div>
                        </div>
                      </div>
                      <Badge className="rounded-none border bg-[hsl(var(--card))] text-[hsl(var(--foreground))]">
                        {e.type === "Birthday" ? "🎉" : "✨"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </Shell>

            <Shell title="Quick Links" subtitle="Common employee actions">
              <div className="grid grid-cols-1 gap-2">
                <a
                  href="/peoplehr/documents"
                  className="border p-2 hover:border-[hsl(var(--primary))] transition-colors"
                >
                  <div className="text-[11px] font-semibold">Documents</div>
                  <div className="text-[10px] text-muted-foreground">
                    IDs • contracts • letters
                  </div>
                </a>
                <a
                  href="/peoplehr/claims"
                  className="border p-2 hover:border-[hsl(var(--primary))] transition-colors"
                >
                  <div className="text-[11px] font-semibold">Claims</div>
                  <div className="text-[10px] text-muted-foreground">
                    Travel • food • misc
                  </div>
                </a>
                <a
                  href="/peoplehr/helpdesk"
                  className="border p-2 hover:border-[hsl(var(--primary))] transition-colors"
                >
                  <div className="text-[11px] font-semibold">Helpdesk</div>
                  <div className="text-[10px] text-muted-foreground">
                    IT/HR tickets
                  </div>
                </a>
              </div>
            </Shell>
          </div>
        </div>
      </div>
    </div>
  );
}
