"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type PeopleHRFilters = {
  businessUnit: string;
  location: string;
  range: string;
  search: string;
};

export default function PeopleHRDashboardFilters({
  value,
  onChange,
  className,
}: {
  value: PeopleHRFilters;
  onChange: (v: PeopleHRFilters) => void;
  className?: string;
}) {
  return (
    <div className={cn("w-full flex flex-col gap-2", className)}>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
        <div className="md:col-span-3">
          <div className="text-[10px] text-muted-foreground mb-1">Business Unit</div>
          <select
            value={value.businessUnit}
            onChange={(e) => onChange({ ...value, businessUnit: e.target.value })}
            className="w-full border bg-[hsl(var(--card))] h-8 px-2 text-[11px] rounded-none"
          >
            <option>All Units</option>
            <option>India Operations</option>
            <option>UAE Operations</option>
            <option>Marine Division</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[10px] text-muted-foreground mb-1">Location</div>
          <select
            value={value.location}
            onChange={(e) => onChange({ ...value, location: e.target.value })}
            className="w-full border bg-[hsl(var(--card))] h-8 px-2 text-[11px] rounded-none"
          >
            <option>All Locations</option>
            <option>Noida</option>
            <option>Mumbai</option>
            <option>Dubai</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[10px] text-muted-foreground mb-1">Date Range</div>
          <select
            value={value.range}
            onChange={(e) => onChange({ ...value, range: e.target.value })}
            className="w-full border bg-[hsl(var(--card))] h-8 px-2 text-[11px] rounded-none"
          >
            <option>Today</option>
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>FY to date</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <div className="text-[10px] text-muted-foreground mb-1">Search</div>
          <input
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
            placeholder="Employee / Req / Doc / Ticket…"
            className="w-full border bg-[hsl(var(--card))] h-8 px-2 text-[11px] rounded-none"
          />
        </div>
      </div>

      <div className="text-[10px] text-muted-foreground">
        Applies to charts, approvals, alerts, and focus widgets.
      </div>
    </div>
  );
}
