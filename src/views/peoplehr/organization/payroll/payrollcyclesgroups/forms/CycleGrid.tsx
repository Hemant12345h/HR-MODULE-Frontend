"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  CalendarDays,
  Lock,
  Unlock,
  Users,
  FileText,
  ArrowUpRightSquare,
  X,
} from "lucide-react";

export const cycleGridMeta = {
  title: "All Payroll Cycles",
  subtitle: "Period-based payroll configuration.",
};

type CycleGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
};

// Temporary dummy data
const DUMMY_CYCLES: RowData[] = [
  {
    id: 1,
    cycleName: "JAN-2025",
    period: "01 Jan 2025 → 31 Jan 2025",
    status: "draft",
    groups: 3,
    employees: 210,
  },
  {
    id: 2,
    cycleName: "DEC-2024",
    period: "01 Dec 2024 → 31 Dec 2024",
    status: "locked",
    groups: 3,
    employees: 205,
  },
  {
    id: 3,
    cycleName: "FEB-2025",
    period: "01 Feb 2025 → 28 Feb 2025",
    status: "open",
    groups: 4,
    employees: 220,
  },
];

function getStatusBadge(status: string = "") {
  status = status.toLowerCase();

  if (status === "draft")
    return {
      label: "Draft",
      className: "border-amber-600 text-amber-600 bg-amber-500/10",
    };

  if (status === "open")
    return {
      label: "Open",
      className: "border-blue-600 text-blue-600 bg-blue-500/10",
    };

  if (status === "locked")
    return {
      label: "Locked",
      className: "border-red-600 text-red-600 bg-red-500/10",
    };

  return {
    label: status,
    className: "border-[hsl(var(--border))] text-muted-foreground",
  };
}

function CycleCard({
  cycle,
  active,
  onRowAction,
}: {
  cycle: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const statusInfo = getStatusBadge(cycle.status);

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer",
        active
          ? "border-[hsl(var(--primary))]"
          : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", cycle)}
    >
      {/* Top Section */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-xs font-semibold">{cycle.cycleName}</span>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <CalendarDays className="w-3 h-3" />
            {cycle.period}
          </span>
        </div>

        {/* Buttons */}
        <div className="flex flex-col items-end gap-1 text-[10px]" onClick={stop}>
          <div className="flex gap-1">
            <button
              className="btn-pressable border px-1.5 py-1"
              onClick={() => onRowAction("pdf", cycle)}
            >
              <FileText className="w-3 h-3" />
            </button>

            <button
              className="btn-pressable border px-1.5 py-1"
              onClick={() => onRowAction("edit", cycle)}
            >
              <ArrowUpRightSquare className="w-3 h-3" />
            </button>

            <button
              className="btn-pressable border px-1.5 py-1"
              onClick={() => onRowAction("delete", cycle)}
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Status */}
          <span
            className={cn(
              "mt-1 px-1.5 py-[2px] text-[10px] border",
              statusInfo.className
            )}
          >
            {statusInfo.label}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="px-3 py-2 flex flex-col text-[11px] gap-2 text-muted-foreground">
        <div className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          <span>{cycle.employees} Employees</span>
        </div>

        <div className="text-[10px]">
          Groups Assigned: <span className="font-medium">{cycle.groups}</span>
        </div>
      </div>
    </div>
  );
}

export default function CycleGrid({
  onRowAction,
  selectedRow,
}: CycleGridProps) {
  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing <span className="font-medium">{DUMMY_CYCLES.length}</span> payroll cycles.
        </p>
      </div>

      <div className="flex-1 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {DUMMY_CYCLES.map((cycle) => {
            const active = selectedRow && selectedRow.id === cycle.id;
            return (
              <CycleCard
                key={cycle.id}
                cycle={cycle}
                active={!!active}
                onRowAction={onRowAction}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
