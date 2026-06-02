// peoplehr/organization/policies/performancecycles/PerformanceCyclesGrid.tsx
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
  Building2,
  Info,
  CalendarClock,
  ShieldCheck,
  Target,
  Users,
  Layers,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const performanceCyclesGridMeta = {
  title: "Performance Cycles",
  subtitle: "Define appraisal cycles, stages, eligibility, and timelines.",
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
    cycleCode: "FY25-H1",
    cycleName: "FY25 Half Year (H1)",
    periodFrom: "2025-04-01",
    periodTo: "2025-09-30",
    frequency: "Half Yearly",
    method: "Goals + Competencies",
    defaultCycle: "yes",
    eligibility: "All confirmed employees",
    participants: 420,
    stageCount: 5,
    notes: "Standard H1 cycle for corporate staff.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    cycleCode: "FY25-Q2-OPS",
    cycleName: "FY25 Q2 Ops Review",
    periodFrom: "2025-07-01",
    periodTo: "2025-09-30",
    frequency: "Quarterly",
    method: "Goals Only",
    defaultCycle: "no",
    eligibility: "Ops staff + supervisors",
    participants: 68,
    stageCount: 4,
    notes: "Ops reviews aligned to shift rosters.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    cycleCode: "FY24-LEG",
    cycleName: "FY24 Legacy Cycle (Archived)",
    periodFrom: "2024-04-01",
    periodTo: "2025-03-31",
    frequency: "Yearly",
    method: "Legacy Form",
    defaultCycle: "no",
    eligibility: "Archived",
    participants: 0,
    stageCount: 0,
    notes: "Kept for audits only.",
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

function CycleCard({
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

  const code = (row.cycleCode as string) || "—";
  const name = (row.cycleName as string) || "Unnamed Cycle";
  const bu = (row.businessUnit as string) || "BU not set";

  const pFrom = (row.periodFrom as string) || "—";
  const pTo = (row.periodTo as string) || "—";
  const freq = (row.frequency as string) || "—";
  const method = (row.method as string) || "—";
  const elig = (row.eligibility as string) || "—";
  const parts = row.participants as number | undefined;
  const stages = row.stageCount as number | undefined;
  const notes = (row.notes as string) || "";
  const def = ((row.defaultCycle as string) || "no").toLowerCase() === "yes";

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
              {freq}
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
            <IconButton title="Open cycle PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit cycle" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone cycle" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete cycle" onClick={() => onRowAction("delete", row)}>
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
            <Target className="w-4 h-4" />
            <span>
              Method: <span className="text-foreground font-medium">{method}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>
              Eligibility: <span className="text-foreground font-medium">{elig}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Layers className="w-4 h-4" />
            <span>
              Stages: <span className="text-foreground font-medium">{typeof stages === "number" ? stages : 0}</span>
              <span className="text-muted-foreground"> • Participants: </span>
              <span className="text-foreground font-medium">{typeof parts === "number" ? parts : 0}</span>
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
          <span className="truncate">Cycle: {name}</span>
          <span className="whitespace-nowrap">{freq}</span>
        </div>
      </div>
    </div>
  );
}

export default function PerformanceCyclesGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;
      if (!q) return true;

      const hay = [
        r.cycleCode,
        r.cycleName,
        r.businessUnit,
        r.frequency,
        r.method,
        r.eligibility,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, frequency…"
              className="bg-transparent outline-none text-xs w-[300px] max-w-[65vw]"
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
          Showing <span className="font-medium text-foreground">{filtered.length}</span> cycles.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <CycleCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(PerformanceCyclesGrid as any).formMeta = performanceCyclesGridMeta;
