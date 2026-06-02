// peoplehr/organization/leaveattendance/shiftattendancepolicies/ShiftAttendancePoliciesGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import IconButton from "@/compos/other/IconButton";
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
  Clock4,
  ShieldCheck,
  Info,
} from "lucide-react";

export const shiftAttendancePoliciesGridMeta = {
  title: "Shift Attendance Policies",
  subtitle: "Define shifts, grace, late/early rules, overtime and rounding.",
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
    policyCode: "CORP-GEN",
    policyName: "Corporate General Policy",
    defaultPolicy: "yes",
    totalShifts: 2,
    graceInMins: 10,
    graceOutMins: 10,
    lateMarkAfterMins: 15,
    halfDayAfterMins: 180,
    overtimeEnabled: "yes",
    rounding: "15 mins",
    mappedUnits: 4,
    effectiveFrom: "2025-01-01",
    notes: "Standard office rules.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    policyCode: "OPS-24X7",
    policyName: "Ops 24x7 Rotational Policy",
    defaultPolicy: "no",
    totalShifts: 3,
    graceInMins: 5,
    graceOutMins: 5,
    lateMarkAfterMins: 10,
    halfDayAfterMins: 120,
    overtimeEnabled: "yes",
    rounding: "30 mins",
    mappedUnits: 1,
    effectiveFrom: "2025-01-01",
    notes: "Shift-based attendance.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "Manufacturing",
    policyCode: "MFG-LEG",
    policyName: "Manufacturing Legacy Policy",
    defaultPolicy: "no",
    totalShifts: 2,
    graceInMins: 0,
    graceOutMins: 0,
    lateMarkAfterMins: 0,
    halfDayAfterMins: 240,
    overtimeEnabled: "no",
    rounding: "None",
    mappedUnits: 0,
    effectiveFrom: "2024-01-01",
    notes: "Archived for audits.",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") {
    return {
      label: "Active",
      icon: BadgeCheck,
      className:
        "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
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
    className:
      "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function PolicyCard({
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

  const code = (row.policyCode as string) || "—";
  const name = (row.policyName as string) || "Unnamed Policy";
  const bu = (row.businessUnit as string) || "BU not set";
  const def = ((row.defaultPolicy as string) || "no").toLowerCase() === "yes";

  const shifts = row.totalShifts as number | undefined;
  const graceIn = row.graceInMins as number | undefined;
  const graceOut = row.graceOutMins as number | undefined;
  const late = row.lateMarkAfterMins as number | undefined;
  const half = row.halfDayAfterMins as number | undefined;

  const ot = ((row.overtimeEnabled as string) || "no").toLowerCase() === "yes";
  const rounding = (row.rounding as string) || "—";
  const mapped = row.mappedUnits as number | undefined;
  const eff = (row.effectiveFrom as string) || "—";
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
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">{code}</span>
            {def && (
              <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Default
              </span>
            )}
          </div>
          <div className="text-sm font-semibold truncate">{name}</div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton
              title="Open policy PDF"
              onClick={() => onRowAction("view", row)}
            >
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Edit policy"
              onClick={() => onRowAction("edit", row)}
            >
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Clone policy"
              onClick={() => onRowAction("clone", row)}
            >
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton
              danger
              title="Delete policy"
              onClick={() => onRowAction("delete", row)}
            >
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span
            className={cn(
              "px-2 py-[2px] border text-xs flex items-center gap-1 rounded-none",
              status.className
            )}
          >
            <StatusIcon className="w-4 h-4" />
            {status.label}
          </span>
        </div>
      </div>

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock4 className="w-4 h-4" />
            <span>
              Shifts:{" "}
              <span className="text-foreground font-medium">
                {typeof shifts === "number" ? shifts : "—"}
              </span>
              <span className="text-muted-foreground"> • OT: </span>
              <span className="text-foreground font-medium">
                {ot ? "Enabled" : "Disabled"}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>
              Grace In/Out:{" "}
              <span className="text-foreground font-medium">
                {typeof graceIn === "number" ? graceIn : "—"} /{" "}
                {typeof graceOut === "number" ? graceOut : "—"} mins
              </span>
              <span className="text-muted-foreground"> • Late Mark: </span>
              <span className="text-foreground font-medium">
                {typeof late === "number" ? late : "—"} mins
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>
              Half Day After:{" "}
              <span className="text-foreground font-medium">
                {typeof half === "number" ? half : "—"} mins
              </span>
              <span className="text-muted-foreground"> • Rounding: </span>
              <span className="text-foreground font-medium">{rounding}</span>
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
            Effective From:{" "}
            <span className="text-foreground font-medium">{eff}</span>
          </span>
          <span className="whitespace-nowrap">
            Mapped Units:{" "}
            <span className="text-foreground font-medium">
              {typeof mapped === "number" ? mapped : 0}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ShiftAttendancePoliciesGrid({
  onRowAction,
  selectedRow,
  rows,
}: Props) {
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
        r.policyCode,
        r.policyName,
        r.businessUnit,
        r.notes,
        r.rounding,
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
              placeholder="Search policy code, name, BU…"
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
                  status === k
                    ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                    : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          policies.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return (
              <PolicyCard
                key={r.id as React.Key}
                row={r}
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

(ShiftAttendancePoliciesGrid as any).formMeta = shiftAttendancePoliciesGridMeta;
