"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";

import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Building2,
  User2,
  Phone,
  Mail,
  Info,
} from "lucide-react";

import type { DepartmentRow } from "../types";

/* ---------------- META ---------------- */

export const departmentsGridMeta = {
  title: "All Departments",
  subtitle: "Visual snapshot of each department with key details.",
};

/* ---------------- PROPS ---------------- */

type DepartmentsGridProps = {
  onRowAction: (action: string, row: DepartmentRow) => void;
  selectedRow: DepartmentRow | null;
  rows?: DepartmentRow[];
};

/* ---------------- STATUS ---------------- */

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

/* ---------------- CARD ---------------- */

function DepartmentCard({
  dept,
  active,
  onRowAction,
}: {
  dept: DepartmentRow;
  active: boolean;
  onRowAction: (action: string, row: DepartmentRow) => void;
}) {
  const statusInfo = getStatusBadge(dept.status);

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", dept)}
    >
      {/* HEADER */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="text-[10px] text-muted-foreground font-semibold">
            {dept.department_code}
          </div>

          <div className="text-xs font-semibold truncate">
            {dept.department_name}
          </div>

          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Building2 className="w-3 h-3" />
            <span className="truncate">{dept.short_name}</span>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex flex-col items-end gap-1 text-[10px]" onClick={stop}>
          <div className="flex gap-1">
            <button
              className="btn-pressable border px-1.5 py-1"
              onClick={() => onRowAction("view", dept)}
            >
              <FileText className="w-3 h-3" />
            </button>

            <button
              className="btn-pressable border px-1.5 py-1"
              onClick={() => onRowAction("edit", dept)}
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>

            <button
              className="btn-pressable border px-1.5 py-1"
              onClick={() => onRowAction("delete", dept)}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          <span className={cn("mt-1 px-1.5 py-[2px] text-[10px] border", statusInfo.className)}>
            {statusInfo.label}
          </span>
        </div>
      </div>

      {/* BODY */}
      <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-muted-foreground">
            <User2 className="w-3 h-3" />
            <span>{dept.hod_employee_id ?? "Not assigned"}</span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground">
            <Mail className="w-3 h-3" />
            <span className="truncate">{dept.department_email || "N/A"}</span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground">
            <Phone className="w-3 h-3" />
            <span>{dept.department_phone || "N/A"}</span>
          </div>

          {dept.department_description && (
            <div className="flex items-start gap-1 text-muted-foreground">
              <Info className="w-3 h-3 mt-[1px]" />
              <span className="line-clamp-2">
                {dept.department_description}
              </span>
            </div>
          )}
        </div>

        <div className="mt-2 pt-2 border-t text-[10px] text-muted-foreground flex justify-between">
          <span>{dept.department_name}</span>
          <span>{statusInfo.label}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- GRID ---------------- */

export default function DepartmentsGrid({
  onRowAction,
  selectedRow,
  rows = [],
}: DepartmentsGridProps) {
  const data = rows;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing <span className="font-medium">{data.length}</span> departments
        </p>
      </div>

      <div className="flex-1 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.map((dept) => (
            <DepartmentCard
              key={dept.department_id}
              dept={dept}
              active={selectedRow?.department_id === dept.department_id}
              onRowAction={onRowAction}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

(DepartmentsGrid as any).formMeta = departmentsGridMeta;