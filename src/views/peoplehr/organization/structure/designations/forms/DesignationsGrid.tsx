"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";

import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  UserSquare2,
  Info,
} from "lucide-react";

export const designationsGridMeta = {
  title: "All Designations",
  subtitle: "Visual snapshot of each designation with key details.",
};

type DesignationsGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

/* ---------- DUMMY DATA (replace with API later) ---------- */

const DUMMY_DESIGNATIONS: RowData[] = [
  {
    id: 1,
    designationCode: "MGR01",
    designationName: "Manager",
    shortName: "Mgr",
    group: "A",
    status: "active",
    description: "Manages a team and is responsible for delivery.",
  },
  {
    id: 2,
    designationCode: "EXE02",
    designationName: "Executive",
    shortName: "Exec",
    group: "B",
    status: "active",
    description: "Supports day-to-day operations and reporting.",
  },
  {
    id: 3,
    designationCode: "TECH03",
    designationName: "Technician",
    shortName: "Tech",
    group: "W",
    status: "inactive",
    description: "Legacy designation, merged with Field Engineer.",
  },
];

function getStatusBadge(status: string | undefined) {
  const s = (status || "").toLowerCase();
  if (s === "active") {
    return {
      label: "Active",
      className:
        "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
    };
  }
  if (s === "inactive") {
    return {
      label: "Inactive",
      className:
        "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5",
    };
  }
  return {
    label: status || "Unknown",
    className:
      "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function getGroupLabel(g: string | undefined) {
  if (!g) return "Not grouped";
  if (g === "A") return "Group A";
  if (g === "B") return "Group B";
  if (g === "C") return "Group C";
  if (g === "D") return "Group D";
  if (g === "W") return "Worker / Staff";
  return g;
}

/* ---------- SINGLE CARD ---------- */

function DesignationCard({
  desig,
  active,
  onRowAction,
}: {
  desig: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const statusInfo = getStatusBadge(desig.status as string | undefined);

  const handleCardClick = () => {
    onRowAction("edit", desig);
  };

  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const code = (desig.designationCode as string) || "";
  const name = (desig.designationName as string) || "Unnamed Designation";
  const shortName = (desig.shortName as string) || "";
  const group = getGroupLabel(desig.group as string | undefined);
  const desc = (desig.description as string) || "";

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={handleCardClick}
    >
      {/* TOP STRIP */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        {/* Left: code + name + group */}
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="font-semibold">{code}</span>
            {shortName && (
              <>
                <span>•</span>
                <span>{shortName}</span>
              </>
            )}
          </div>
          <div className="text-xs font-semibold truncate">
            {name}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <UserSquare2 className="w-3 h-3" />
            <span className="truncate">{group}</span>
          </div>
        </div>

        {/* Right: actions + status */}
        <div
          className="flex flex-col items-end gap-1 text-[10px]"
          onClick={stop}
        >
          <div className="flex gap-1">
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open designation PDF"
              onClick={() => onRowAction("view", desig)}
            >
              <FileText className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open designation form"
              onClick={() => onRowAction("edit", desig)}
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Delete designation"
              onClick={() => onRowAction("delete", desig)}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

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

      {/* BODY */}
      <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
        <div className="space-y-1">
          {desc && (
            <div className="flex items-start gap-1 text-muted-foreground">
              <Info className="w-3 h-3 mt-[1px]" />
              <span className="line-clamp-3">{desc}</span>
            </div>
          )}
        </div>

        <div className="mt-2 pt-2 border-t text-[10px] text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">Designation: {name}</span>
          <span className="whitespace-nowrap">Status: {statusInfo.label}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- GRID WRAPPER ---------- */

export default function DesignationsGrid({
  onRowAction,
  selectedRow,
  rows,
}: DesignationsGridProps) {
  const data = rows && rows.length > 0 ? rows : DUMMY_DESIGNATIONS;

  return (
    <div className="w-full h-full flex flex-col">
      {/* Info bar */}
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing{" "}
          <span className="font-medium">{data.length}</span> designations in
          card view.
        </p>
      </div>

      {/* Cards grid */}
      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.map((desig: RowData) => {
            const active = selectedRow && selectedRow.id === desig.id;
            return (
              <DesignationCard
                key={desig.id as React.Key}
                desig={desig}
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

(DesignationsGrid as any).formMeta = designationsGridMeta;
