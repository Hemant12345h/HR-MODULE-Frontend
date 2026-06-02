// peoplehr/recruitment/dashboard/RecruitmentOnboardingDashboardFilters.tsx
"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";

export type RoFilters = {
  businessUnit: string;
  location: string;
  range: string;
  owner: string;
  stage: string;
  search: string;
};

export default function RecruitmentOnboardingDashboardFilters({
  value,
  onChange,
  className,
}: {
  value: RoFilters;
  onChange: (v: RoFilters) => void;
  className?: string;
}) {
  const bu = useMemo(() => ["All Units", "Corporate", "Operations", "Manufacturing"], []);
  const loc = useMemo(() => ["All Locations", "HO", "Plant", "Site A", "Site B"], []);
  const range = useMemo(() => ["Today", "Last 7 days", "Last 30 days", "This Quarter"], []);
  const owner = useMemo(() => ["All Owners", "Me", "HR Ops", "Recruiter A", "Recruiter B"], []);
  const stage = useMemo(
    () => [
      "All Stages",
      "Manpower Planning",
      "Job Requisitions",
      "Applicant Tracking",
      "Interviews & Feedback",
      "Offer Management",
      "Pre-Joining Checklist",
      "Onboarding Cases",
      "Onboarding Workspace",
      "Approvals & Exceptions",
    ],
    []
  );

  return (
    <div className={cn("w-full flex flex-col gap-2", className)}>
      <div className="grid grid-cols-12 gap-2">
        <Select
          col="col-span-12 md:col-span-2"
          label="Business Unit"
          value={value.businessUnit}
          options={bu}
          onChange={(x) => onChange({ ...value, businessUnit: x })}
        />
        <Select
          col="col-span-12 md:col-span-2"
          label="Location"
          value={value.location}
          options={loc}
          onChange={(x) => onChange({ ...value, location: x })}
        />
        <Select
          col="col-span-12 md:col-span-2"
          label="Range"
          value={value.range}
          options={range}
          onChange={(x) => onChange({ ...value, range: x })}
        />
        <Select
          col="col-span-12 md:col-span-2"
          label="Owner"
          value={value.owner}
          options={owner}
          onChange={(x) => onChange({ ...value, owner: x })}
        />
        <Select
          col="col-span-12 md:col-span-3"
          label="Stage"
          value={value.stage}
          options={stage}
          onChange={(x) => onChange({ ...value, stage: x })}
        />
        <div className="col-span-12 md:col-span-1">
          <div className="text-[12px] text-muted-foreground">Search</div>
          <input
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
            placeholder="req / candidate / case…"
            className="mt-1 w-full border bg-transparent px-2 py-2 text-[12px] outline-none rounded-none"
          />
        </div>
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
  col,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  col: string;
}) {
  return (
    <div className={col}>
      <div className="text-[12px] text-muted-foreground">{label}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border bg-transparent px-2 py-2 text-[12px] outline-none rounded-none"
      >
        {options.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
    </div>
  );
}
