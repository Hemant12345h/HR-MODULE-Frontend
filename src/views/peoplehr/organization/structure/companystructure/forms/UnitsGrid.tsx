// src/views/organization/UnitsGrid.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Globe2,
  User2,
} from "lucide-react";

// 🔹 Meta info (similar pattern to formMeta)
export const unitsGridMeta = {
  title: "All Business Units",
  subtitle: "Visual snapshot of each business unit with key details.",
};

type UnitsGridProps = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
};

// Dummy data for now – later replace with API data
const DUMMY_UNITS: RowData[] = [
  {
    id: 1,
    unitCode: "BU-001",
    unitName: "Global IT Services",
    unitShortName: "GIT",
    parentOrganisation: "Default Organisation",
    businessLine: "IT Services",
    region: "India",
    country: "India",
    timezone: "Asia/Kolkata",
    currency: "INR",
    unitHead: "Ravi Kumar",
    status: "active",
    officialEmail: "git@company.com",
    officialPhone: "+91-9876543210",
    hrEnabled: true,
    payrollEnabled: true,
    attendanceEnabled: true,
    logoUrl: "", // later from backend
  },
  {
    id: 2,
    unitCode: "BU-002",
    unitName: "Middle East Operations",
    unitShortName: "MEO",
    parentOrganisation: "Group Holding",
    businessLine: "Logistics",
    region: "Middle East",
    country: "UAE",
    timezone: "Asia/Dubai",
    currency: "AED",
    unitHead: "Fatima Ali",
    status: "active",
    officialEmail: "meo@company.com",
    officialPhone: "+971-555555555",
    hrEnabled: true,
    payrollEnabled: false,
    attendanceEnabled: true,
    logoUrl: "",
  },
  {
    id: 3,
    unitCode: "BU-003",
    unitName: "Europe Manufacturing",
    unitShortName: "EU-MFG",
    parentOrganisation: "Group Holding",
    businessLine: "Manufacturing",
    region: "Europe",
    country: "Germany",
    timezone: "Europe/Berlin",
    currency: "EUR",
    unitHead: "Anna Schmidt",
    status: "on-hold",
    officialEmail: "eumfg@company.com",
    officialPhone: "+49-301234567",
    hrEnabled: false,
    payrollEnabled: false,
    attendanceEnabled: true,
    logoUrl: "",
  },
  {
    id: 4,
    unitCode: "BU-004",
    unitName: "South Operations",
    unitShortName: "MEO",
    parentOrganisation: "Group Holding",
    businessLine: "Logistics",
    region: "Middle East",
    country: "UAE",
    timezone: "Asia/Dubai",
    currency: "AED",
    unitHead: "Ram Kumar",
    status: "active",
    officialEmail: "meo@company.com",
    officialPhone: "+971-666666665",
    hrEnabled: true,
    payrollEnabled: true,
    attendanceEnabled: true,
    logoUrl: "",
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
  if (s === "on-hold" || s === "onhold") {
    return {
      label: "On Hold",
      className:
        "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5",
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
    label: s || "Unknown",
    className:
      "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function getInitials(name: string | undefined) {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (
    (parts[0].charAt(0) || "").toUpperCase() +
    (parts[1].charAt(0) || "").toUpperCase()
  );
}

function ModulesBadges({
  hr,
  payroll,
  attendance,
}: {
  hr?: boolean;
  payroll?: boolean;
  attendance?: boolean;
}) {
  const items: { key: string; label: string; enabled: boolean }[] = [
    { key: "hr", label: "HR", enabled: !!hr },
    { key: "payroll", label: "Payroll", enabled: !!payroll },
    { key: "attendance", label: "Attendance", enabled: !!attendance },
  ];

  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {items.map((it) => (
        <span
          key={it.key}
          className={cn(
            "px-1.5 py-[2px] text-[10px] border",
            it.enabled
              ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]"
              : "border-[hsl(var(--border))] text-muted-foreground opacity-60"
          )}
        >
          {it.label}
        </span>
      ))}
    </div>
  );
}

function UnitCard({
  unit,
  active,
  onRowAction,
}: {
  unit: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const statusInfo = getStatusBadge(unit.status as string | undefined);

  const handleCardClick = () => {
    onRowAction("edit", unit);
  };

  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none",
        active
          ? "border-[hsl(var(--primary))]"
          : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]"
      )}
      onClick={handleCardClick}
    >
      {/* Top strip with logo + actions */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        {/* Logo + primary titles */}
        <div className="flex items-center gap-2">
          {/* Logo block */}
          <div className="w-9 h-9 border flex items-center justify-center text-[11px] font-semibold bg-[hsl(var(--muted))]">
            {unit.logoUrl ? (
              <img
                src={unit.logoUrl as string}
                alt={unit.unitName as string}
                className="w-full h-full object-cover"
              />
            ) : (
              getInitials(unit.unitShortName || unit.unitName)
            )}
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-semibold truncate max-w-[160px]">
              {unit.unitName}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {unit.unitCode} • {unit.unitShortName}
            </span>
          </div>
        </div>

        {/* Actions: pdf, edit, delete */}
        <div
          className="flex flex-col items-end gap-1 text-[10px]"
          onClick={stop}
        >
          <div className="flex gap-1">
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open unit PDF"
              onClick={() => onRowAction("view", unit)}
            >
              <FileText className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Open unit form"
              onClick={() => onRowAction("edit", unit)}
            >
              <SquareArrowOutUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
              title="Delete unit"
              onClick={() => onRowAction("delete", unit)}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          {/* Status pill */}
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
      <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
        <div className="space-y-1">
          {/* Region / Country */}
          <div className="flex items-center gap-1 text-muted-foreground">
            <Globe2 className="w-3 h-3" />
            <span>
              {unit.region || "-"} {unit.country ? `• ${unit.country}` : ""}
            </span>
          </div>

          {/* Head */}
          <div className="flex items-center gap-1 text-muted-foreground">
            <User2 className="w-3 h-3" />
            <span>{unit.unitHead || "Unit head not set"}</span>
          </div>

          {/* Business line */}
          {unit.businessLine && (
            <div className="text-muted-foreground">
              Line of Business:{" "}
              <span className="font-medium">{unit.businessLine}</span>
            </div>
          )}

          {/* Modules */}
          <ModulesBadges
            hr={unit.hrEnabled as boolean}
            payroll={unit.payrollEnabled as boolean}
            attendance={unit.attendanceEnabled as boolean}
          />
        </div>

        {/* Footer: Contact / currency */}
        <div className="mt-2 pt-2 border-t flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
          <span className="truncate">
            {unit.officialEmail || "Email not set"}
          </span>
          <span className="whitespace-nowrap">
            {unit.currency ? `Currency: ${unit.currency}` : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function UnitsGrid({ onRowAction, selectedRow }: UnitsGridProps) {
  return (
    <div className="w-full h-full flex flex-col">
      {/* Info bar (optional) */}
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing{" "}
          <span className="font-medium">{DUMMY_UNITS.length}</span> business
          units in card view.
        </p>
      </div>

      {/* Cards grid */}
      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {DUMMY_UNITS.map((unit) => {
            const active = selectedRow && selectedRow.id === unit.id;
            return (
              <UnitCard
                key={unit.id}
                unit={unit}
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

// Attach meta if you want same pattern usage
(UnitsGrid as any).formMeta = unitsGridMeta;
