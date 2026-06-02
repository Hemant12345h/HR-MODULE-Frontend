"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Users,
  CalendarDays,
} from "lucide-react";

export const payrollGroupsGridMeta = {
  title: "All Payroll Groups",
  subtitle: "List of payroll groups and their high-level details.",
};

type PayrollGroupsGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY_GROUPS: RowData[] = [
  {
    id: 1,
    groupCode: "PG-MGMT",
    groupName: "Management Monthly",
    payFrequency: "monthly",
    numComponents: 8,
    numEmployees: 12,
    description: "For management and leadership roles.",
  },
  {
    id: 2,
    groupCode: "PG-STAFF",
    groupName: "Staff Monthly",
    payFrequency: "monthly",
    numComponents: 6,
    numEmployees: 80,
    description: "Standard staff payroll group.",
  },
];

function PayrollGroupCard({
  group,
  active,
  onRowAction,
}: {
  group: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const code = (group.groupCode as string) || "";
  const name = (group.groupName as string) || "Unnamed Group";
  const freq = (group.payFrequency as string) || "monthly";
  const comps = (group.numComponents as number) ?? 0;
  const emps = (group.numEmployees as number) ?? 0;
  const desc = (group.description as string) || "";

  const handleClick = () => onRowAction("edit", group);
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none",
        active
          ? "border-[hsl(var(--primary))]"
          : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]"
      )}
      onClick={handleClick}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2 text-[11px]">
        <div className="flex flex-col min-w-0 gap-0.5">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="font-semibold">{code}</span>
            <span>•</span>
            <span className="uppercase">{freq}</span>
          </div>
          <div className="text-xs font-semibold truncate">
            {name}
          </div>
        </div>

        <div
          className="flex flex-col items-end gap-1 text-[10px]"
          onClick={stop}
        >
          <div className="flex gap-1">
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open group PDF"
              onClick={() => onRowAction("view", group)}
            >
              <FileText className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open group builder"
              onClick={() => onRowAction("edit", group)}
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Delete group"
              onClick={() => onRowAction("delete", group)}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-muted-foreground">
            <CalendarDays className="w-3 h-3" />
            <span>{freq === "monthly" ? "Monthly" : freq}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="w-3 h-3" />
            <span>
              {emps} employees • {comps} components
            </span>
          </div>
          {desc && (
            <div className="text-muted-foreground">
              <span className="line-clamp-2">{desc}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PayrollGroupsGrid({
  onRowAction,
  selectedRow,
  rows,
}: PayrollGroupsGridProps) {
  const data = rows && rows.length > 0 ? rows : DUMMY_GROUPS;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing{" "}
          <span className="font-medium">{data.length}</span> payroll groups.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.map((g: RowData) => {
            const active = selectedRow && selectedRow.id === g.id;
            return (
              <PayrollGroupCard
                key={g.id as React.Key}
                group={g}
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

(PayrollGroupsGrid as any).formMeta = payrollGroupsGridMeta;
