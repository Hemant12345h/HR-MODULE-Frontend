// peoplehr/recruitment/dashboard/RecruitmentOnboardingDashboard.tsx
"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { SquareArrowOutUpRight } from "lucide-react";
import SmartDrawer from "@/compos/other/SmartDrawer";

import RecruitmentOnboardingPipelineFull from "./recruitmentdb/RecruitmentOnboardingPipelineFull";

import RecruitmentOnboardingPulsePanel, {
  type RoKpi,
} from "./recruitmentdb/RecruitmentOnboardingPulsePanel";
import RecruitmentOnboardingInsightsTabs from "./recruitmentdb/RecruitmentOnboardingInsightsTabs";
import RecruitmentOnboardingActionCenter from "./recruitmentdb/RecruitmentOnboardingActionCenter";
import RecruitmentOnboardingDashboardFilters, {
  type RoFilters,
} from "./recruitmentdb/RecruitmentOnboardingDashboardFilters";
import RecruitmentOnboardingMyFocus from "./recruitmentdb/RecruitmentOnboardingMyFocus";
import RecruitmentOnboardingRecentActivity from "./recruitmentdb/RecruitmentOnboardingRecentActivity";

export default function RecruitmentOnboardingDashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState<string>("Details");
  const [drawerSubtitle, setDrawerSubtitle] = useState<string>("");

  const [filters, setFilters] = useState<RoFilters>({
    businessUnit: "All Units",
    location: "All Locations",
    range: "Last 30 days",
    owner: "All Owners",
    stage: "All Stages",
    search: "",
  });

  const openDetail = (payload: { title: string; subtitle?: string }) => {
    setDrawerTitle(payload.title);
    setDrawerSubtitle(payload.subtitle || "");
    setDrawerOpen(true);
  };

  const openKpi = (k: RoKpi) =>
    openDetail({ title: k.label, subtitle: k.sub || String(k.value) });

  const drawerContext = useMemo(() => {
    const parts = [
      filters.businessUnit,
      filters.location,
      filters.range,
      filters.owner,
      filters.stage,
      filters.search ? `Search: ${filters.search}` : null,
    ].filter(Boolean);
    return parts.join(" • ");
  }, [filters]);

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] overflow-hidden">
      {/* header */}
      <div className="border-b px-3 py-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold">
            Recruitment → Onboarding Command Center
          </div>
          <div className="text-[12px] text-muted-foreground">
            Plan • Requisition • Applicants • Interviews • Offer • Pre-Join •
            Onboarding • Exceptions
          </div>
        </div>

        <a
          href="/peoplehr"
          className="inline-flex"
          title="Open PeopleHR module"
        >
          <Button variant="outline" className="rounded-none h-8 text-[12px]">
            Open Module <SquareArrowOutUpRight className="w-4 h-4 ml-2" />
          </Button>
        </a>
      </div>

      {/* filters */}
      <div className="border-b px-3 py-2 bg-[hsl(var(--background))]">
        <RecruitmentOnboardingDashboardFilters
          value={filters}
          onChange={setFilters}
        />
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-3">
        {/* NEW: full width pipeline (after filters) */}
        <div className="border-b px-3 py-2 bg-[hsl(var(--background))]">
          <RecruitmentOnboardingPipelineFull onOpenDetail={openDetail} />
        </div>

        {/* body */}
        <div className="flex-1 p-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* left rail */}
            <div className="lg:col-span-3">
              <RecruitmentOnboardingPulsePanel onPick={openKpi} />
            </div>

            {/* center */}
            <div className="lg:col-span-6 min-h-[560px]">
              <RecruitmentOnboardingInsightsTabs
                className="h-[560px]"
                onOpenDetail={openDetail}
              />
            </div>

            {/* right */}
            <div className="lg:col-span-3">
              <RecruitmentOnboardingActionCenter onOpen={openDetail} />
            </div>

            {/* second row */}
            <div className="lg:col-span-6">
              <RecruitmentOnboardingMyFocus onOpen={openDetail} />
            </div>
            <div className="lg:col-span-6">
              <RecruitmentOnboardingRecentActivity onOpen={openDetail} />
            </div>
          </div>
        </div>
      </div>
      <SmartDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={drawerTitle}
        subtitle={drawerSubtitle}
        width={900}
        footer={
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-[12px] text-muted-foreground truncate">
              {drawerContext || "Dummy data • connect APIs later"}
            </div>
            <Button
              variant="outline"
              className="rounded-none h-8 text-[12px]"
              onClick={() => setDrawerOpen(false)}
            >
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-[12px]">
          <div className="border p-3 bg-[hsl(var(--card))]">
            <div className="text-xs font-semibold">
              What to show here (later)
            </div>
            <ul className="mt-2 list-disc pl-5 text-[12px] text-muted-foreground space-y-1">
              <li>
                Filtered list of requisitions / candidates / onboarding cases
              </li>
              <li>Stage timeline with SLA drift and bottlenecks</li>
              <li>Approval trail + exception history</li>
              <li>Pre-joining checklist completion %</li>
              <li>Offer → joining conversion breakdown</li>
            </ul>
          </div>
        </div>
      </SmartDrawer>
    </div>
  );
}
