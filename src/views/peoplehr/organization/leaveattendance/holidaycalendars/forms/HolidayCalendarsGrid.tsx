// peoplehr/organization/leaveattendance/holidaycalendars/HolidayCalendarsGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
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
  CalendarDays,
  MapPin,
  Info,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const holidayCalendarsGridMeta = {
  title: "Holiday Calendars",
  subtitle: "Maintain holidays by location and map calendars to units.",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

/* ---------- DUMMY DATA ---------- */

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    businessUnit: "Corporate",
    calendarCode: "IND-25",
    calendarName: "India – 2025",
    location: "India",
    year: 2025,
    totalHolidays: 14,
    weekendPolicy: "Sat/Sun",
    mappedUnits: 3,
    effectiveFrom: "2025-01-01",
    notes: "National + restricted list maintained by HR.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    calendarCode: "UAE-25",
    calendarName: "UAE – 2025",
    location: "UAE",
    year: 2025,
    totalHolidays: 12,
    weekendPolicy: "Fri/Sat",
    mappedUnits: 1,
    effectiveFrom: "2025-01-01",
    notes: "Includes Eid (subject to moon sighting).",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "Manufacturing",
    calendarCode: "IND-24",
    calendarName: "India – 2024 (Legacy)",
    location: "India",
    year: 2024,
    totalHolidays: 13,
    weekendPolicy: "Sat/Sun",
    mappedUnits: 0,
    effectiveFrom: "2024-01-01",
    notes: "Archived. Kept for payroll audits.",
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

function CalendarCard({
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

  const code = (row.calendarCode as string) || "—";
  const name = (row.calendarName as string) || "Unnamed Calendar";
  const bu = (row.businessUnit as string) || "BU not set";
  const location = (row.location as string) || "—";
  const year = row.year as number | undefined;
  const total = row.totalHolidays as number | undefined;
  const weekend = (row.weekendPolicy as string) || "—";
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
            <span className="border px-2 py-[2px] text-xs rounded-none">
              {year ? `FY ${year}` : "—"}
            </span>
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
              title="Open holiday PDF"
              onClick={() => onRowAction("view", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
            >
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Edit calendar"
              onClick={() => onRowAction("edit", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
            >
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Clone calendar"
              onClick={() => onRowAction("clone", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
            >
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Delete calendar"
              onClick={() => onRowAction("delete", row)}
              className="px-2 py-1 flex items-center justify-center rounded-none"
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

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>
              Location: <span className="text-foreground font-medium">{location}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="w-4 h-4" />
            <span>
              Holidays: <span className="text-foreground font-medium">{typeof total === "number" ? total : "—"}</span>
              <span className="text-muted-foreground"> • Weekend: </span>
              <span className="text-foreground font-medium">{weekend}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span>
              Mapped Units: <span className="text-foreground font-medium">{typeof mapped === "number" ? mapped : 0}</span>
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
            Effective From: <span className="text-foreground font-medium">{eff}</span>
          </span>
          <span className="whitespace-nowrap">
            Code: <span className="text-foreground font-medium">{code}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function HolidayCalendarsGrid({ onRowAction, selectedRow, rows }: Props) {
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
      const hay = [r.calendarCode, r.calendarName, r.location, r.businessUnit, r.notes]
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
              placeholder="Search code, name, location…"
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
          Showing <span className="font-medium text-foreground">{filtered.length}</span> calendars.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <CalendarCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(HolidayCalendarsGrid as any).formMeta = holidayCalendarsGridMeta;
