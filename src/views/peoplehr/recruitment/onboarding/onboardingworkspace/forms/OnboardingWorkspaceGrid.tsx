// peoplehr/recruitment/onboarding/onboardingworkspace/forms/OnboardingWorkspaceGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Search, BadgeCheck, BadgeX, Info, FileText, SquareArrowOutUpRight, Building2, CalendarClock, Target } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const onboardingWorkspaceGridMeta = {
  title: "Onboarding Workspace",
  subtitle: "Worklist of active onboarding cases. Open to execute activities.",
};

type Props = {
  selectedRow: RowData | null;
  onOpen: (row: RowData) => void;
  onViewPdf: (row: RowData) => void;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    stage: "PRE_JOINING",
    businessUnit: "Corporate",
    caseNo: "ONB-2025-0018",
    candidateName: "Aarav Sharma",
    position: "Software Engineer",
    joiningDate: "2025-02-10",
    manager: "Prakash S.",
    hrOwner: "HR Ops",
    progress: 42,
    notes: "Waiting for education certificates + bank details.",
    templates: { checklist: "PJC-0007", formalities: "JF-001", induction: "IND-0007", probation: "PROB-0010" },
  },
  {
    id: 2,
    status: "active",
    stage: "JOINING_DAY",
    businessUnit: "Operations",
    caseNo: "ONB-2025-0031",
    candidateName: "Neha Verma",
    position: "Field Supervisor",
    joiningDate: "2025-01-20",
    manager: "Ops Head",
    hrOwner: "Ops HR",
    progress: 78,
    notes: "Joining formalities scheduled. Safety induction pending.",
    templates: { checklist: "PJC-0011", formalities: "JF-OPS-01", induction: "IND-0014", probation: "PROB-0022" },
  },
  {
    id: 3,
    status: "inactive",
    stage: "CLOSED",
    businessUnit: "All Units",
    caseNo: "ONB-2024-0199",
    candidateName: "Legacy Case (Archive)",
    position: "—",
    joiningDate: "2024-08-01",
    manager: "—",
    hrOwner: "—",
    progress: 100,
    notes: "For audit only.",
    templates: { checklist: "PJC-ARCH-02", formalities: "—", induction: "IND-ARCH-02", probation: "PROB-ARCH-01" },
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return { label: "Active", icon: BadgeCheck, cls: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (s === "inactive") return { label: "Inactive", icon: BadgeX, cls: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };
  return { label: status || "Unknown", icon: Info, cls: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function stageText(stage?: string) {
  return String(stage || "").replaceAll("_", " ");
}

export default function OnboardingWorkspaceGrid({ selectedRow, onOpen, onViewPdf, rows }: Props) {
  const data = rows?.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = String(r.status || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;
      if (!q) return true;
      const hay = [r.caseNo, r.candidateName, r.position, r.businessUnit, r.joiningDate, r.stage, r.progress]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case, candidate…"
              className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatus(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  status === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> cases.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((r) => {
            const active = selectedRow?.id === r.id;
            const b = badgeForStatus(String(r.status || ""));
            const BIcon = b.icon;
            const pr = Math.max(0, Math.min(100, Number(r.progress || 0)));

            return (
              <div
                key={String(r.id)}
                className={cn(
                  "border bg-[hsl(var(--card))] rounded-none cursor-pointer select-none",
                  active ? "border-[hsl(var(--primary))] border-l-[8px] pl-3" : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
                )}
                onClick={() => onOpen(r)}
              >
                <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground font-semibold">{String(r.caseNo || "—")}</div>
                    <div className="text-sm font-semibold truncate">{String(r.candidateName || "—")}</div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                      <span className="border px-2 py-[2px] rounded-none">{stageText(String(r.stage || ""))}</span>
                      <span className="border px-2 py-[2px] rounded-none flex items-center gap-1">
                        <Target className="w-4 h-4" />
                        {pr}%
                      </span>
                      <span className={cn("border px-2 py-[2px] rounded-none flex items-center gap-1", b.cls)}>
                        <BIcon className="w-4 h-4" />
                        {b.label}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <IconButton title="Open PDF" onClick={() => onViewPdf(r)}>
                      <FileText className="w-4 h-4" />
                    </IconButton>
                    <IconButton title="Open Workspace" onClick={() => onOpen(r)}>
                      <SquareArrowOutUpRight className="w-4 h-4" />
                    </IconButton>
                  </div>
                </div>

                <div className="px-3 py-3 text-xs">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-4 h-4" />
                    <span className="truncate">
                      BU: <span className="text-foreground font-medium">{String(r.businessUnit || "—")}</span> •{" "}
                      <span className="text-foreground font-medium">{String(r.position || "—")}</span>
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                    <CalendarClock className="w-4 h-4" />
                    <span>
                      Joining: <span className="text-foreground font-medium">{String(r.joiningDate || "—")}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

(OnboardingWorkspaceGrid as any).formMeta = onboardingWorkspaceGridMeta;
