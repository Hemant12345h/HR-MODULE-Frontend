"use client";

import React from "react";
import { cn } from "@/lib/utils";

import { usePayrollCycleGroupStore } from "./groups/store/usePayrollCycleGroupStore";

import CycleSelector from "./groups/components/CycleSelector";
import AvailableGroupsList from "./groups/components/AvailableGroupsList";
import AssignedGroupsList from "./groups/components/AvailableGroupsList";
import AdjustmentPanel from "./groups/components/AdjustmentPanel";

export const AssignGroupsMeta = {
  title: "Payroll Assign Groups",
  subtitle: "Define period and applicable payroll groups.",
};


export default function AssignGroups() {
  const cycle = usePayrollCycleGroupStore((s) => s.selectedCycle);

  return (
    <div
      className={cn(
        "w-full h-full flex flex-col border bg-[hsl(var(--background))]"
      )}
    >
      {/* HEADER */}
      <div className="border-b px-4 py-2 flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col">
          <h1 className="text-base font-semibold">Payroll Cycles & Groups</h1>
          <p className="text-[11px] text-muted-foreground">
            Assign salary groups, add cycle-based adjustments & manage
            month-wise structure.
          </p>
        </div>
      </div>

      {/* CYCLE SELECTOR */}
      <div className="border-b p-2">
        <CycleSelector />
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex-1 min-h-0 flex">
        {/* LEFT — Available Groups */}
        <AvailableGroupsList />

        {/* MIDDLE — Assigned Groups */}
        <AssignedGroupsList />

        {/* RIGHT SLIDE PANEL — Appears dynamically */}
        <AdjustmentPanel />
      </div>
    </div>
  );
}

(AssignGroups as any).formMeta = AssignGroupsMeta;
