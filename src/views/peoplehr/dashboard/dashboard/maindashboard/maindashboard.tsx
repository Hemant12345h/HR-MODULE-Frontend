"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { SquareArrowOutUpRight } from "lucide-react";

import SmartDrawer from "@/compos/other/SmartDrawer";
import PeoplePulsePanel, { type PulseKpi } from "./PeoplePulsePanel";
import PeopleHRInsightsTabs from "./PeopleHRInsightsTabs";
import PeopleHRActionCenter from "./PeopleHRActionCenter";

import PeopleHRDashboardFilters, {
  type PeopleHRFilters,
} from "./PeopleHRDashboardFilters";
import PeopleHRMyFocus from "./PeopleHRMyFocus";
import PeopleHRRecentActivity from "./PeopleHRRecentActivity";

export default function PeopleHRDashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState<string>("Details");
  const [drawerSubtitle, setDrawerSubtitle] = useState<string>("");

  const [filters, setFilters] = useState<PeopleHRFilters>({
    businessUnit: "All Units",
    location: "All Locations",
    range: "Last 30 days",
    search: "",
  });

  const openDetail = (payload: { title: string; subtitle?: string }) => {
    setDrawerTitle(payload.title);
    setDrawerSubtitle(payload.subtitle || "");
    setDrawerOpen(true);
  };

  const openKpi = (k: PulseKpi) => {
    openDetail({ title: k.label, subtitle: k.sub || k.value });
  };

  const drawerContext = useMemo(() => {
    const parts = [
      filters.businessUnit,
      filters.location,
      filters.range,
      filters.search ? `Search: ${filters.search}` : null,
    ].filter(Boolean);
    return parts.join(" • ");
  }, [filters]);

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
      {/* header */}
      <div className="border-b px-3 py-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold">PeopleHR Command Center</div>
          <div className="text-[11px] text-muted-foreground">
            Workforce • Hiring • Attendance • Controls • Approvals
          </div>
        </div>

        <a
          href="/peoplehr"
          className="inline-flex"
          title="Open PeopleHR module"
        >
          <Button variant="outline" className="rounded-none h-8 text-[11px]">
            Open Module <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
          </Button>
        </a>
      </div>


      {/* NEW: filters */}
      <div className="border-b px-3 py-2 bg-[hsl(var(--background))]">
        <PeopleHRDashboardFilters value={filters} onChange={setFilters} />
      </div>

      {/* body */}
      <div className="flex-1 min-h-0 overflow-auto p-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* left rail */}
          <div className="lg:col-span-3">
            <PeoplePulsePanel onPick={openKpi} />
          </div>

          {/* center */}
          <div className="lg:col-span-6 min-h-[520px]">
            <PeopleHRInsightsTabs
              className="h-[520px]"
              onOpenDetail={openDetail}
            />
          </div>

          {/* right */}
          <div className="lg:col-span-3">
            <PeopleHRActionCenter onOpen={openDetail} />
          </div>

          {/* NEW: second row */}
          <div className="lg:col-span-6">
            <PeopleHRMyFocus onOpen={openDetail} />
          </div>
          <div className="lg:col-span-6">
            <PeopleHRRecentActivity onOpen={openDetail} />
          </div>
        </div>
      </div>


      <SmartDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={drawerTitle}
        subtitle={drawerSubtitle}
        width={860}
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-[11px] text-muted-foreground truncate">
              {drawerContext || "Dummy data • connect APIs later"}
            </div>
            <Button
              variant="outline"
              className="rounded-none h-8 text-[11px]"
              onClick={() => setDrawerOpen(false)}
            >
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-[12px]">
          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="text-xs font-semibold">What you can show here</div>
            <ul className="mt-2 list-disc pl-5 text-[11px] text-muted-foreground space-y-1">
              <li>Filtered list (by department / location / company)</li>
              <li>Employee list preview + quick actions</li>
              <li>Approval workflow trail</li>
              <li>Document expiry list and reminders</li>
              <li>Trend charts for selected metric</li>
            </ul>
          </div>
        </div>
      </SmartDrawer>
    </div>
  );
}
