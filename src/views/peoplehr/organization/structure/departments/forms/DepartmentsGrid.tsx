"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";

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

export const departmentsGridMeta = {
  title: "All Departments",
  subtitle: "Visual snapshot of each department with key details.",
};

type DepartmentsGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

/* ---------- DUMMY DATA ---------- */

const DUMMY_DEPARTMENTS: RowData[] = [
  {
    id: 1,
    deptStatus: "active",
    businessunit: "Global IT Services",
    departmentCode: "IT01",
    departmentName: "Information Technology",
    shortName: "IT",
    costCenterId: "cc301",
    hod: "Ravi Kumar",
    deptEmail: "it@company.com",
    deptPhone: "+91-9876543210",
    deptDescription: "Handles all infrastructure, applications and support.",
  },
  {
    id: 2,
    deptStatus: "active",
    businessunit: "Corporate",
    departmentCode: "HR01",
    departmentName: "Human Resources",
    shortName: "HR",
    costCenterId: "cc202",
    hod: "Anita Sharma",
    deptEmail: "hr@company.com",
    deptPhone: "+91-9999999999",
    deptDescription: "Talent, payroll and employee engagement.",
  },
  {
    id: 3,
    deptStatus: "inactive",
    businessunit: "Manufacturing",
    departmentCode: "OPS02",
    departmentName: "Legacy Operations",
    shortName: "OPS2",
    costCenterId: "cc401",
    hod: "Not Assigned",
    deptEmail: "",
    deptPhone: "",
    deptDescription: "Merged into Central Operations from FY25.",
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

/* ---------- SINGLE CARD ---------- */

function DepartmentCard({
  dept,
  active,
  onRowAction,
}: {
  dept: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const statusInfo = getStatusBadge(dept.deptStatus as string | undefined);

  const handleCardClick = () => {
    onRowAction("edit", dept);
  };

  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const code = (dept.departmentCode as string) || "";
  const name = (dept.departmentName as string) || "Unnamed Department";
  const bu = (dept.businessunit as string) || "Business unit not set";
  const hod = (dept.hod as string) || "Head not set";
  const email = (dept.deptEmail as string) || "Email not set";
  const phone = (dept.deptPhone as string) || "Phone not set";
  const desc = (dept.deptDescription as string) || "";
  const shortName = (dept.shortName as string) || "";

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
        {/* Left: code + name + BU */}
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
            <Building2 className="w-3 h-3" />
            <span className="truncate">{bu}</span>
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
              title="Open department PDF"
              onClick={() => onRowAction("view", dept)}
            >
              <FileText className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open department form"
              onClick={() => onRowAction("edit", dept)}
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Delete department"
              onClick={() => onRowAction("delete", dept)}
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
          {/* HOD */}
          <div className="flex items-center gap-1 text-muted-foreground">
            <User2 className="w-3 h-3" />
            <span>{hod}</span>
          </div>

          {/* Email */}
          <div className="flex items-center gap-1 text-muted-foreground">
            <Mail className="w-3 h-3" />
            <span className="truncate">{email}</span>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-1 text-muted-foreground">
            <Phone className="w-3 h-3" />
            <span>{phone}</span>
          </div>

          {/* Description */}
          {desc && (
            <div className="flex items-start gap-1 text-muted-foreground">
              <Info className="w-3 h-3 mt-[1px]" />
              <span className="line-clamp-2">{desc}</span>
            </div>
          )}
        </div>

        <div className="mt-2 pt-2 border-t text-[10px] text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">Department: {name}</span>
          <span className="whitespace-nowrap">Status: {statusInfo.label}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- GRID WRAPPER ---------- */

export default function DepartmentsGrid({
  onRowAction,
  selectedRow,
  rows,
}: DepartmentsGridProps) {
  const data = rows && rows.length > 0 ? rows : DUMMY_DEPARTMENTS;

  return (
    <div className="w-full h-full flex flex-col">
      {/* Info bar */}
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing{" "}
          <span className="font-medium">{data.length}</span> departments in
          card view.
        </p>
      </div>

      {/* Cards grid */}
      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.map((dept: RowData) => {
            const active = selectedRow && selectedRow.id === dept.id;
            return (
              <DepartmentCard
                key={dept.id as React.Key}
                dept={dept}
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

(DepartmentsGrid as any).formMeta = departmentsGridMeta;
