// peoplehr/organization/leaveattendance/leavemasters/LeaveMastersGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  BadgeCheck,
  BadgeX,
  Building2,
  CalendarDays,
  Coins,
  Repeat2,
  Info,
  Search,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const leaveMastersGridMeta = {
  title: "Leave Masters",
  subtitle: "Create and govern leave types (accruals, eligibility, carry forward).",
};

type LeaveMastersGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

/* ---------- DUMMY DATA ---------- */

const DUMMY_LEAVES: RowData[] = [
  {
    id: 1,
    status: "active",
    businessUnit: "Corporate",
    leaveCode: "CL",
    leaveName: "Casual Leave",
    paidType: "paid",
    accrualType: "monthly",
    accrualRate: 1.0,
    maxBalance: 12,
    carryForward: "yes",
    carryForwardMax: 6,
    encashment: "no",
    minServiceDays: 0,
    appliesTo: "All Employees",
    effectiveFrom: "2025-01-01",
    notes: "Short personal leave. Approval required.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    leaveCode: "SL",
    leaveName: "Sick Leave",
    paidType: "paid",
    accrualType: "monthly",
    accrualRate: 1.0,
    maxBalance: 12,
    carryForward: "yes",
    carryForwardMax: 12,
    encashment: "no",
    minServiceDays: 0,
    appliesTo: "All Employees",
    effectiveFrom: "2025-01-01",
    notes: "Medical certificate required beyond 2 days.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "Manufacturing",
    leaveCode: "EL",
    leaveName: "Earned Leave (Legacy)",
    paidType: "paid",
    accrualType: "yearly",
    accrualRate: 18,
    maxBalance: 45,
    carryForward: "yes",
    carryForwardMax: 30,
    encashment: "yes",
    minServiceDays: 180,
    appliesTo: "Confirmed Employees",
    effectiveFrom: "2024-01-01",
    notes: "Replaced with EL2 from FY26.",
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

function pillForPaidType(paidType?: string) {
  const p = (paidType || "").toLowerCase();
  if (p === "paid") return "border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5";
  if (p === "unpaid") return "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

/* ---------- CARD ---------- */

function LeaveCard({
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

  const leaveCode = (row.leaveCode as string) || "—";
  const leaveName = (row.leaveName as string) || "Unnamed Leave";
  const bu = (row.businessUnit as string) || "BU not set";
  const paidType = (row.paidType as string) || "Unknown";
  const accrualType = (row.accrualType as string) || "—";
  const accrualRate = row.accrualRate as number | undefined;
  const maxBalance = row.maxBalance as number | undefined;
  const carryForward = ((row.carryForward as string) || "no").toLowerCase();
  const carryMax = row.carryForwardMax as number | undefined;
  const effFrom = (row.effectiveFrom as string) || "—";
  const notes = (row.notes as string) || "";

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
      {/* TOP */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">{leaveCode}</span>
            <span className="px-2 py-[2px] border text-xs rounded-none">{paidType.toUpperCase()}</span>
          </div>
          <div className="text-sm font-semibold truncate">{leaveName}</div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton
              title="Open leave policy PDF"
              onClick={() => onRowAction("view", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
            >
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Open leave form"
              onClick={() => onRowAction("edit", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
            >
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Delete leave type"
              onClick={() => onRowAction("delete", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
              danger
            >
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span className={cn("px-2 py-[2px] border text-xs flex items-center gap-1 rounded-none", status.className)}>
            <StatusIcon className="w-4 h-4" />
            {status.label}
          </span>
        </div>
      </div>

      {/* BODY */}
      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Repeat2 className="w-4 h-4" />
            <span>
              Accrual: <span className="text-foreground font-medium">{accrualType}</span>
              {typeof accrualRate === "number" ? <span className="text-muted-foreground"> • Rate: </span> : null}
              {typeof accrualRate === "number" ? <span className="text-foreground font-medium">{accrualRate}</span> : null}
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Coins className="w-4 h-4" />
            <span>
              Max Balance:{" "}
              <span className="text-foreground font-medium">{typeof maxBalance === "number" ? maxBalance : "—"}</span>
              <span className="text-muted-foreground"> • Paid: </span>
              <span className={cn("px-2 py-[2px] border rounded-none", pillForPaidType(paidType))}>
                {paidType.toUpperCase()}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="w-4 h-4" />
            <span>
              Carry Forward: <span className="text-foreground font-medium">{carryForward === "yes" ? "Yes" : "No"}</span>
              {carryForward === "yes" ? (
                <>
                  <span className="text-muted-foreground"> • Max: </span>
                  <span className="text-foreground font-medium">{typeof carryMax === "number" ? carryMax : "—"}</span>
                </>
              ) : null}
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
          <span className="truncate">
            Effective From: <span className="text-foreground font-medium">{effFrom}</span>
          </span>
          <span className="whitespace-nowrap">
            Code: <span className="text-foreground font-medium">{leaveCode}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- GRID WRAPPER ---------- */

export default function LeaveMastersGrid({ onRowAction, selectedRow, rows }: LeaveMastersGridProps) {
  const data = rows && rows.length > 0 ? rows : DUMMY_LEAVES;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      if (!q) return true;
      const hay = [r.leaveCode, r.leaveName, r.businessUnit, r.paidType, r.accrualType, r.notes]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status]);

  return (
    <div className="w-full h-full flex flex-col">
      {/* FILTER BAR */}
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leave code, name, BU, rules…"
              className="bg-transparent outline-none text-xs w-[260px] max-w-[60vw]"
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
          Showing <span className="font-medium text-foreground">{filtered.length}</span> leave types.
        </p>
      </div>

      {/* CARDS GRID */}
      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <LeaveCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(LeaveMastersGrid as any).formMeta = leaveMastersGridMeta;
