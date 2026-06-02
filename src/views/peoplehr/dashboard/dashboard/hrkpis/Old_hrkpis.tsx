"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SimpleTabs from "@/compos/other/SimpleTabs";
import { Button } from "@/components/ui/button";
import {
  Users,
  UserMinus,
  Timer,
  BadgeCheck,
  CalendarClock,
  AlertTriangle,
} from "lucide-react";

type KpiTone = "ok" | "warn" | "bad" | "info";
type Kpi = {
  key: string;
  label: string;
  value: string;
  change: string;
  tone: KpiTone;
  icon: React.ComponentType<{ className?: string }>;
  hint: string;
};

function toneCls(t: KpiTone) {
  if (t === "ok") return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
}

function FilterBar({
  value,
  onChange,
}: {
  value: { unit: string; location: string; period: string; search: string };
  onChange: (v: { unit: string; location: string; period: string; search: string }) => void;
}) {
  return (
    <div className="border bg-[hsl(var(--background))] p-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-[12px]">
        <div className="md:col-span-3">
          <div className="text-[12px] text-muted-foreground mb-1">Business Unit</div>
          <select
            value={value.unit}
            onChange={(e) => onChange({ ...value, unit: e.target.value })}
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          >
            <option>All Units</option>
            <option>India Operations</option>
            <option>UAE Operations</option>
            <option>Marine Division</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[12px] text-muted-foreground mb-1">Location</div>
          <select
            value={value.location}
            onChange={(e) => onChange({ ...value, location: e.target.value })}
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          >
            <option>All Locations</option>
            <option>Noida</option>
            <option>Mumbai</option>
            <option>Dubai</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[12px] text-muted-foreground mb-1">Period</div>
          <select
            value={value.period}
            onChange={(e) => onChange({ ...value, period: e.target.value })}
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          >
            <option>Today</option>
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>FY to date</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[12px] text-muted-foreground mb-1">Search</div>
          <input
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
            placeholder="Dept / Grade / Category…"
            className="w-full border bg-[hsl(var(--card))] h-9 px-2 text-[12px] rounded-none"
          />
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  k,
  onOpen,
}: {
  k: Kpi;
  onOpen: (payload: { title: string; subtitle?: string; key: string }) => void;
}) {
  const Icon = k.icon;
  return (
    <button
      type="button"
      onClick={() => onOpen({ title: k.label, subtitle: `${k.value} • ${k.change}`, key: k.key })}
      className="border bg-[hsl(var(--card))] p-3 text-left hover:border-[hsl(var(--primary))] transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] text-muted-foreground">{k.label}</div>
          <div className="text-[18px] font-semibold leading-tight mt-1">{k.value}</div>
          <div className="text-[12px] text-muted-foreground mt-1">{k.hint}</div>
        </div>
        <div className={cn("border px-2 py-1 text-[12px] inline-flex items-center gap-2", toneCls(k.tone))}>
          <Icon className="w-4 h-4" />
          {k.change}
        </div>
      </div>
    </button>
  );
}

function BreakdownTable({
  rows,
}: {
  rows: { sno: number; name: string; value: string; note?: string }[];
}) {
  return (
    <div className="border bg-[hsl(var(--card))] overflow-auto">
      <table className="w-full text-[12px]">
        <thead className="sticky top-0 bg-[hsl(var(--card))] border-b">
          <tr className="text-left">
            <th className="p-2 border-r w-[70px]">S.No</th>
            <th className="p-2 border-r">Segment</th>
            <th className="p-2 border-r w-[140px]">Value</th>
            <th className="p-2">Notes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.sno} className="border-b">
              <td className="p-2 border-r">{r.sno}</td>
              <td className="p-2 border-r">{r.name}</td>
              <td className="p-2 border-r font-semibold">{r.value}</td>
              <td className="p-2 text-muted-foreground">{r.note || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PeopleHRKpisDashboard() {
  const [filters, setFilters] = useState({
    unit: "All Units",
    location: "All Locations",
    period: "Last 30 days",
    search: "",
  });

  // ✅ FIX: controlled tabs state
  const [activeTab, setActiveTab] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState("Details");
  const [drawerSubtitle, setDrawerSubtitle] = useState("");
  const [drawerKey, setDrawerKey] = useState<string>("");

  const openDetail = (p: { title: string; subtitle?: string; key: string }) => {
    setDrawerTitle(p.title);
    setDrawerSubtitle(p.subtitle || "");
    setDrawerKey(p.key);
    setDrawerOpen(true);
  };

  const kpis: Kpi[] = useMemo(
    () => [
      { key: "headcount", label: "Headcount", value: "1,284", change: "+1.2%", tone: "info", icon: Users, hint: "Active employees" },
      { key: "attrition", label: "Attrition (MTD)", value: "1.3%", change: "-0.2%", tone: "warn", icon: UserMinus, hint: "Exits this month" },
      { key: "timeToHire", label: "Time to Hire", value: "16 days", change: "+2d", tone: "warn", icon: Timer, hint: "Req → Offer accepted" },
      { key: "attendance", label: "Attendance", value: "96.1%", change: "+0.4%", tone: "ok", icon: CalendarClock, hint: "Today’s present %" },
      { key: "payroll", label: "Payroll Readiness", value: "92%", change: "Watch", tone: "warn", icon: AlertTriangle, hint: "Inputs complete" },
      { key: "compliance", label: "Compliance", value: "OK", change: "OK", tone: "ok", icon: BadgeCheck, hint: "No critical violations" },
    ],
    []
  );

  const deptRows = useMemo(
    () => [
      { sno: 1, name: "Operations", value: "46%", note: "Largest headcount" },
      { sno: 2, name: "Projects", value: "21%", note: "Hiring active" },
      { sno: 3, name: "IT", value: "14%", note: "Stable attrition" },
      { sno: 4, name: "Finance", value: "9%", note: "High attendance" },
      { sno: 5, name: "HR", value: "10%", note: "Controls owner" },
    ],
    []
  );

  const locRows = useMemo(
    () => [
      { sno: 1, name: "Noida", value: "58%", note: "HQ location" },
      { sno: 2, name: "Mumbai", value: "24%", note: "Operations" },
      { sno: 3, name: "Dubai", value: "18%", note: "UAE unit" },
    ],
    []
  );

  const overview = (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {kpis.map((k) => (
        <KpiCard key={k.key} k={k} onOpen={openDetail} />
      ))}
    </div>
  );

  const tabs = [
    { title: "Overview", content: overview, showDot: true },
    { title: "By Department", content: <BreakdownTable rows={deptRows} />, showDot: false },
    { title: "By Location", content: <BreakdownTable rows={locRows} />, showDot: false },
  ];

  const drawerRows = useMemo(() => {
    if (drawerKey === "payroll")
      return [
        { sno: 1, name: "Missing inputs", value: "5 employees", note: "Overtime / allowances" },
        { sno: 2, name: "Pending approvals", value: "12 items", note: "Claims / leaves" },
        { sno: 3, name: "Locked sheets", value: "2", note: "Awaiting review" },
      ];
    if (drawerKey === "attrition")
      return [
        { sno: 1, name: "Voluntary", value: "11", note: "Career move" },
        { sno: 2, name: "Involuntary", value: "6", note: "Performance / policy" },
        { sno: 3, name: "Risk pockets", value: "IT + Projects", note: "Exit interviews needed" },
      ];
    return [
      { sno: 1, name: "Sample segment", value: "Value", note: "Wire API later" },
      { sno: 2, name: "Another segment", value: "Value", note: "Filters apply" },
    ];
  }, [drawerKey]);

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
      <div className="border-b px-3 py-2">
        <div className="text-[14px] font-semibold">HR KPIs</div>
        <div className="text-[12px] text-muted-foreground">
          KPI cockpit • breakdown by department/location • drill-down
        </div>
      </div>

      <div className="p-3">
        <FilterBar value={filters} onChange={setFilters} />
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 pb-3">
        <SimpleTabs
          tabs={tabs}
          activeIndex={activeTab}
          onTabChange={(i) => setActiveTab(i)}
          distributeTab
          className="h-full"
        />
      </div>

      <SmartDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={drawerTitle}
        subtitle={drawerSubtitle}
        width={920}
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-[12px] text-muted-foreground truncate">
              {filters.unit} • {filters.location} • {filters.period}
            </div>
            <Button variant="outline" className="rounded-none h-9 text-[12px]" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-[12px]">
          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="text-[12px] font-semibold">Breakdown</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              Dummy data now. Same drawer pattern everywhere.
            </div>
          </div>
          <BreakdownTable rows={drawerRows} />
        </div>
      </SmartDrawer>
    </div>
  );
}
