"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";

import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Wallet,
  Building2,
  Info,
} from "lucide-react";

export const costCentersGridMeta = {
  title: "All Cost Center's",
  subtitle: "Visual snapshot of each cost center with key details.",
};

type CostCentersGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[]; // later replace DUMMY with real API data
};

/* ---------------- DUMMY DATA ---------------- */

const DUMMY_COSTCENTERS: RowData[] = [
  {
    id: 1,
    costCenterCode: "CC101",
    costCenterName: "Finance Cost Center",
    costGroup: "finance",
    linkedDepartment: "finance",
    budget: 2500000,
    isActive: true,
    ccRemarks: "Handles all corporate finance allocations.",
  },
  {
    id: 2,
    costCenterCode: "CC202",
    costCenterName: "Operations South Zone",
    costGroup: "operations",
    linkedDepartment: "operations",
    budget: 1800000,
    isActive: true,
    ccRemarks: "Primary OPEX unit for southern region.",
  },
  {
    id: 3,
    costCenterCode: "CC303",
    costCenterName: "Admin & Facilities",
    costGroup: "admin",
    linkedDepartment: "hr",
    budget: 900000,
    isActive: false,
    ccRemarks: "Merged with Corporate Services from FY25.",
  },
];

function getGroupLabel(value: string | undefined) {
  const v = (value || "").toLowerCase();
  if (v === "admin") return "Administrative";
  if (v === "operations") return "Operations";
  if (v === "finance") return "Finance";
  if (v === "production") return "Production";
  if (v === "other") return "Other";
  return value || "Not set";
}

function getDepartmentLabel(value: string | undefined) {
  const v = (value || "").toLowerCase();
  if (v === "hr") return "Human Resources";
  if (v === "finance") return "Finance";
  if (v === "operations") return "Operations";
  if (v === "it") return "IT";
  return value || "Not linked";
}

function getActiveBadge(isActive: boolean | undefined) {
  if (isActive) {
    return {
      label: "Active",
      className:
        "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
    };
  }
  return {
    label: "Inactive",
    className:
      "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5",
  };
}

function formatBudget(value: unknown) {
  if (value === null || value === undefined) return "Budget not set";
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  });
}

/* ---------------- SINGLE CARD ---------------- */

function CostCenterCard({
  cc,
  active,
  onRowAction,
}: {
  cc: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const isActive = !!cc.isActive;
  const activeInfo = getActiveBadge(isActive);

  const handleCardClick = () => {
    onRowAction("edit", cc);
  };

  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const code = (cc.costCenterCode as string) || "";
  const name = (cc.costCenterName as string) || "Unnamed Cost Center";
  const group = getGroupLabel(cc.costGroup as string | undefined);
  const dept = getDepartmentLabel(cc.linkedDepartment as string | undefined);
  const budget = formatBudget(cc.budget);
  const remarks = (cc.ccRemarks as string) || "";

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none transition-all",

        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={handleCardClick}
    >
      {/* TOP STRIP */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="font-semibold">{code}</span>
            <span>•</span>
            <span>{group}</span>
          </div>
          <div className="text-xs font-semibold truncate">{name}</div>
        </div>

        <div
          className="flex flex-col items-end gap-1 text-[10px]"
          onClick={stop}
        >
          <div className="flex gap-1">
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open cost center PDF"
              onClick={() => onRowAction("view", cc)}
            >
              <FileText className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open cost center form"
              onClick={() => onRowAction("edit", cc)}
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Delete cost center"
              onClick={() => onRowAction("delete", cc)}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          <span
            className={cn(
              "mt-1 px-1.5 py-[2px] text-[10px] border",
              activeInfo.className
            )}
          >
            {activeInfo.label}
          </span>
        </div>
      </div>

      {/* BODY */}
      <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Building2 className="w-3 h-3" />
            <span>{dept}</span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground">
            <Wallet className="w-3 h-3" />
            <span>Budget: {budget}</span>
          </div>

          {remarks && (
            <div className="flex items-start gap-1 text-muted-foreground">
              <Info className="w-3 h-3 mt-[1px]" />
              <span className="line-clamp-2">{remarks}</span>
            </div>
          )}
        </div>

        <div className="mt-2 pt-2 border-t text-[10px] text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">Cost Group: {group}</span>
          <span className="whitespace-nowrap">
            {isActive ? "In use" : "Archived / inactive"}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- GRID WRAPPER ---------------- */

export default function CostCentersGrid({
  onRowAction,
  selectedRow,
  rows,
}: CostCentersGridProps) {
  const data = rows && rows.length > 0 ? rows : DUMMY_COSTCENTERS;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing <span className="font-medium">{data.length}</span> cost
          centers in card view.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.map((cc: RowData) => {
            const active = selectedRow && selectedRow.id === cc.id;
            return (
              <CostCenterCard
                key={cc.id as React.Key}
                cc={cc}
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

(CostCentersGrid as any).formMeta = costCentersGridMeta;
