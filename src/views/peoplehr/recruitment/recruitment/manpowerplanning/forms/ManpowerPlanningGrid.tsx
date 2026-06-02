// peoplehr/recruitment/recruitment/manpowerplanning/ManpowerPlanningGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Copy,
  BadgeCheck,
  BadgeX,
  Info,
  Building2,
  UsersRound,
  CalendarClock,
  Layers,
  ShieldCheck,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const manpowerPlanningGridMeta = {
  title: "Manpower Planning",
  subtitle: "Plan headcount by department/role, with approvals and budget flags.",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    businessUnit: "Corporate",
    planCode: "MP-FY25-CORP",
    planName: "FY25 Corporate Manpower Plan",
    fiscalYear: "FY25",
    periodFrom: "2025-04-01",
    periodTo: "2026-03-31",
    owner: "HRBP – Corporate",
    approvalStatus: "In Review",
    defaultPlan: "yes",
    positions: 18,
    headcount: 42,
    notes: "Quarterly update based on attrition & new projects.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    planCode: "MP-FY25-OPS-Q3",
    planName: "FY25 Ops Plan – Q3 Additions",
    fiscalYear: "FY25",
    periodFrom: "2025-10-01",
    periodTo: "2025-12-31",
    owner: "Ops HRBP",
    approvalStatus: "Approved",
    defaultPlan: "no",
    positions: 6,
    headcount: 12,
    notes: "Plant expansion hiring window.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    planCode: "MP-FY24-ARCH",
    planName: "FY24 Archived Plan",
    fiscalYear: "FY24",
    periodFrom: "2024-04-01",
    periodTo: "2025-03-31",
    owner: "HR Admin",
    approvalStatus: "Archived",
    defaultPlan: "no",
    positions: 0,
    headcount: 0,
    notes: "Archived for audit.",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") {
    return {
      label: "Active",
      icon: BadgeCheck,
      className: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
    };
  }
  if (s === "inactive") {
    return {
      label: "Inactive",
      icon: BadgeX,
      className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5",
    };
  }
  return {
    label: status || "Unknown",
    icon: Info,
    className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function PlanCard({
  row,
  active,
  onRowAction,
}: {
  row: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const status = badgeForStatus(row.status as string | undefined);
  const StatusIcon = status.icon;

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const code = (row.planCode as string) || "—";
  const name = (row.planName as string) || "Unnamed Plan";
  const bu = (row.businessUnit as string) || "BU not set";

  const fy = (row.fiscalYear as string) || "—";
  const pFrom = (row.periodFrom as string) || "—";
  const pTo = (row.periodTo as string) || "—";
  const owner = (row.owner as string) || "—";
  const appr = (row.approvalStatus as string) || "—";
  const pos = row.positions as number | undefined;
  const hc = row.headcount as number | undefined;
  const notes = (row.notes as string) || "";

  const def = ((row.defaultPlan as string) || "no").toLowerCase() === "yes";

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", row)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">{code}</span>

            {def && (
              <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Default
              </span>
            )}

            <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
              <CalendarClock className="w-4 h-4" />
              {fy}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open plan PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit plan" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone plan" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete plan" onClick={() => onRowAction("delete", row)}>
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span className={cn("px-2 py-[2px] border text-xs flex items-center gap-1 rounded-none", status.className)}>
            <StatusIcon className="w-4 h-4" />
            {status.label}
          </span>
        </div>
      </div>

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>
              Period: <span className="text-foreground font-medium">{pFrom}</span>
              <span className="text-muted-foreground"> → </span>
              <span className="text-foreground font-medium">{pTo}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <UsersRound className="w-4 h-4" />
            <span>
              Requested Headcount:{" "}
              <span className="text-foreground font-medium">{typeof hc === "number" ? hc : 0}</span>
              <span className="text-muted-foreground"> • Positions: </span>
              <span className="text-foreground font-medium">{typeof pos === "number" ? pos : 0}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Layers className="w-4 h-4" />
            <span>
              Approval: <span className="text-foreground font-medium">{appr}</span>
              <span className="text-muted-foreground"> • Owner: </span>
              <span className="text-foreground font-medium">{owner}</span>
            </span>
          </div>

          {notes ? (
            <div className="flex items-start gap-2 text-muted-foreground">
              <Info className="w-4 h-4 mt-[2px]" />
              <span className="line-clamp-2">{notes}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-3 pt-2 border-t text-xs text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">Plan: {name}</span>
          <span className="whitespace-nowrap">{appr}</span>
        </div>
      </div>
    </div>
  );
}

export default function ManpowerPlanningGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [approval, setApproval] = useState<"ALL" | "DRAFT" | "REVIEW" | "APPROVED" | "ARCHIVED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const a = ((r.approvalStatus as string) || "").toLowerCase();
      if (approval === "DRAFT" && !a.includes("draft")) return false;
      if (approval === "REVIEW" && !a.includes("review")) return false;
      if (approval === "APPROVED" && !a.includes("approved")) return false;
      if (approval === "ARCHIVED" && !a.includes("archived")) return false;

      if (!q) return true;

      const hay = [r.planCode, r.planName, r.businessUnit, r.fiscalYear, r.owner, r.approvalStatus, r.notes]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status, approval]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, FY, owner…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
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

          <div className="flex items-center gap-1">
            {(["ALL", "DRAFT", "REVIEW", "APPROVED", "ARCHIVED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setApproval(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  approval === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> plans.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <PlanCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(ManpowerPlanningGrid as any).formMeta = manpowerPlanningGridMeta;
