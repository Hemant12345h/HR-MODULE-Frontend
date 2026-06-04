//HrFrontend\src\views\peoplehr\organization\structure\designations\forms\DesignationsGrid.tsx

"use client";

import React from "react";
import { cn } from "@/lib/utils";

import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  UserSquare2,
  Info,
} from "lucide-react";

import type { DesignationRow } from "../types";

export const designationsGridMeta = {
  title: "All Designations",
  subtitle: "Visual snapshot of each designation with key details.",
};

type DesignationsGridProps = {
  onRowAction: (
    action: string,
    row: DesignationRow
  ) => void;

  selectedRow: DesignationRow | null;

  rows?: DesignationRow[];
};

/* ---------- STATUS ---------- */

function getStatusBadge(status?: string) {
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

/* ---------- GROUP ---------- */

function getGroupLabel(group?: string | null) {
  if (!group) return "Not grouped";

  switch (group) {
    case "A":
      return "Group A";

    case "B":
      return "Group B";

    case "C":
      return "Group C";

    case "D":
      return "Group D";

    case "W":
      return "Worker / Staff";

    default:
      return group;
  }
}

/* ---------- CARD ---------- */

function DesignationCard({
  desig,
  active,
  onRowAction,
}: {
  desig: DesignationRow;
  active: boolean;
  onRowAction: (
    action: string,
    row: DesignationRow
  ) => void;
}) {
  const statusInfo = getStatusBadge(desig.status);

  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const code = desig.designation_code || "";

  const name =
    desig.designation_name || "Unnamed Designation";

  const shortName = desig.short_name || "";

  const group = getGroupLabel(
    desig.designation_group
  );

  const desc =
    desig.designation_description || "";

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", desig)}
    >
      {/* HEADER */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="font-semibold">
              {code}
            </span>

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
            <span className="truncate">
              {group}
            </span>
          </div>
        </div>

        {/* ACTIONS */}
        <div
          className="flex flex-col items-end gap-1 text-[10px]"
          onClick={stop}
        >
          <div className="flex gap-1">
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="View"
              onClick={() =>
                onRowAction("view", desig)
              }
            >
              <FileText className="w-3 h-3" />
            </button>

            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Edit"
              onClick={() =>
                onRowAction("edit", desig)
              }
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>

            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Delete"
              onClick={() =>
                onRowAction("delete", desig)
              }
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

              <span className="line-clamp-3">
                {desc}
              </span>
            </div>
          )}
        </div>

        <div className="mt-2 pt-2 border-t text-[10px] text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">
            Designation: {name}
          </span>

          <span className="whitespace-nowrap">
            Status: {statusInfo.label}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- GRID ---------- */

export default function DesignationsGrid({
  onRowAction,
  selectedRow,
  rows = [],
}: DesignationsGridProps) {
  const data = rows;

  return (
    <div className="w-full h-full flex flex-col">
      {/* INFO BAR */}
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing{" "}
          <span className="font-medium">
            {data.length}
          </span>{" "}
          designations in card view.
        </p>
      </div>

      {/* GRID */}
      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.map((desig) => (
            <DesignationCard
              key={desig.designation_id}
              desig={desig}
              active={
                selectedRow?.designation_id ===
                desig.designation_id
              }
              onRowAction={onRowAction}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

(DesignationsGrid as any).formMeta =
  designationsGridMeta;