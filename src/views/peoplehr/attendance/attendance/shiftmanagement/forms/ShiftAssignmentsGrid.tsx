"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  Info,
  Building2,
  UsersRound,
  CalendarClock,
  GitMerge,
  MapPin,
  Power,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

export const shiftAssignmentsGridMeta = {
  title: "Shift Assignment",
  subtitle:
    "Assign shifts to Teams and track effective periods (Policy is separate).",
};

export const SHIFTS = [
  { code: "GEN", name: "General", inTime: "09:30", outTime: "18:30" },
  { code: "MOR", name: "Morning", inTime: "06:00", outTime: "14:00" },
  { code: "EVE", name: "Evening", inTime: "14:00", outTime: "22:00" },
  { code: "NIT", name: "Night", inTime: "22:00", outTime: "06:00" },
  { code: "FLX", name: "Flexi (Core 11-4)", inTime: "10:00", outTime: "19:00" },
];

export const TEAMS = [
  {
    code: "CORP-ADM",
    name: "Corporate Admin Team",
    businessUnit: "Corporate",
    site: "Ahmedabad",
  },
  {
    code: "OPS-SEC",
    name: "Operations Security Team",
    businessUnit: "Operations",
    site: "Mundra",
  },
  {
    code: "MFG-A",
    name: "Manufacturing Line A",
    businessUnit: "Manufacturing",
    site: "Surat",
  },
  {
    code: "OPS-DSP",
    name: "Dispatch Team",
    businessUnit: "Operations",
    site: "Mundra",
  },
];

const TEAM_MEMBERS: Record<
  string,
  Array<{ empCode: string; name: string; role: string }>
> = {
  "CORP-ADM": [
    { empCode: "E-1007", name: "Meera Iyer", role: "Coordinator" },
    { empCode: "E-1012", name: "Amit Shah", role: "Admin Exec" },
    { empCode: "E-1033", name: "Riya Patel", role: "HR Assistant" },
  ],
  "OPS-SEC": [
    { empCode: "E-2001", name: "Salman Khan", role: "Supervisor" },
    { empCode: "E-2019", name: "Vikas Rao", role: "Guard" },
    { empCode: "E-2024", name: "Nisha Verma", role: "Guard" },
  ],
  "MFG-A": [
    { empCode: "E-3004", name: "Pranav Joshi", role: "Line Lead" },
    { empCode: "E-3011", name: "Kavya Singh", role: "Operator" },
    { empCode: "E-3022", name: "Deepak Yadav", role: "Operator" },
  ],
  "OPS-DSP": [
    { empCode: "E-2102", name: "Pooja Nair", role: "Dispatcher" },
    { empCode: "E-2110", name: "Harsh Mehta", role: "Loader" },
  ],
};

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

type Hist = {
  id: string;
  when: string;
  title: string;
  fromShift?: string;
  toShift?: string;
  by?: string;
  notes?: string;
  tone?: "ok" | "warn" | "bad" | "info";
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    businessUnit: "Corporate",
    site: "Ahmedabad",
    teamCode: "CORP-ADM",
    teamName: "Corporate Admin Team",
    shiftCode: "GEN",
    shiftName: "General",
    shiftIn: "09:30",
    shiftOut: "18:30",
    effectiveFrom: "2025-01-01",
    effectiveTo: "",
    notes: "Default for corporate admin.",
    members: TEAM_MEMBERS["CORP-ADM"],
    history: [
      {
        id: "h1",
        when: "2025-01-01 10:10",
        title: "Assigned",
        toShift: "GEN",
        by: "HR Admin",
        notes: "Initial assignment",
        tone: "ok",
      },
    ] as Hist[],
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    site: "Mundra",
    teamCode: "OPS-SEC",
    teamName: "Operations Security Team",
    shiftCode: "NIT",
    shiftName: "Night",
    shiftIn: "22:00",
    shiftOut: "06:00",
    effectiveFrom: "2025-09-01",
    effectiveTo: "",
    notes: "Night security coverage.",
    members: TEAM_MEMBERS["OPS-SEC"],
    history: [
      {
        id: "h1",
        when: "2025-06-01 09:30",
        title: "Assigned",
        toShift: "EVE",
        by: "Ops HR",
        notes: "Initial for season",
        tone: "info",
      },
      {
        id: "h2",
        when: "2025-09-01 09:30",
        title: "Shift changed",
        fromShift: "EVE",
        toShift: "NIT",
        by: "Ops HR",
        notes: "Night coverage required",
        tone: "warn",
      },
    ] as Hist[],
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "Manufacturing",
    site: "Surat",
    teamCode: "MFG-A",
    teamName: "Manufacturing Line A",
    shiftCode: "MOR",
    shiftName: "Morning",
    shiftIn: "06:00",
    shiftOut: "14:00",
    effectiveFrom: "2024-01-01",
    effectiveTo: "2025-03-31",
    notes: "Old schedule (archived).",
    members: TEAM_MEMBERS["MFG-A"],
    history: [
      {
        id: "h1",
        when: "2024-01-01 08:10",
        title: "Assigned",
        toShift: "MOR",
        by: "MFG HR",
        notes: "Initial",
        tone: "ok",
      },
      {
        id: "h2",
        when: "2025-03-31 18:00",
        title: "Ended",
        fromShift: "MOR",
        toShift: "",
        by: "MFG HR",
        notes: "Policy change",
        tone: "bad",
      },
    ] as Hist[],
  },
];

function deriveState(
  row: RowData,
): "active" | "upcoming" | "expired" | "inactive" {
  const base = String((row as any).status || "").toLowerCase();
  if (base === "inactive") return "inactive";

  const from = String((row as any).effectiveFrom || "");
  const to = String((row as any).effectiveTo || "");
  const today = ymdToday();

  if (from && from > today) return "upcoming";
  if (to && to < today) return "expired";
  return "active";
}

function badgeForState(state: string) {
  const s = (state || "").toLowerCase();
  if (s === "active")
    return {
      label: "Active",
      icon: BadgeCheck,
      className:
        "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
    };
  if (s === "upcoming")
    return {
      label: "Upcoming",
      icon: Info,
      className:
        "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-500/5",
    };
  if (s === "expired")
    return {
      label: "Expired",
      icon: BadgeX,
      className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5",
    };
  if (s === "inactive")
    return {
      label: "Inactive",
      icon: BadgeX,
      className:
        "border-zinc-500 text-zinc-700 dark:text-zinc-300 bg-zinc-500/5",
    };
  return {
    label: state || "Unknown",
    icon: Info,
    className:
      "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function ShiftAssignmentCard({
  row,
  active,
  onRowAction,
}: {
  row: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const st = deriveState(row);
  const badge = badgeForState(st);
  const StatusIcon = badge.icon;

  const teamCode = String((row as any).teamCode || "—");
  const teamName = String((row as any).teamName || "—");
  const bu = String((row as any).businessUnit || "—");
  const site = String((row as any).site || "—");

  const shiftCode = String((row as any).shiftCode || "—");
  const shiftName = String((row as any).shiftName || "—");
  const inTime = String((row as any).shiftIn || "—");
  const outTime = String((row as any).shiftOut || "—");

  const from = String((row as any).effectiveFrom || "—");
  const to = String((row as any).effectiveTo || "");

  const members = Array.isArray((row as any).members)
    ? (row as any).members
    : [];
  const notes = String((row as any).notes || "");

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]",
      )}
      onClick={() => onRowAction("info", row)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
            <span className="font-semibold">{teamCode}</span>

            <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
              <GitMerge className="w-4 h-4" />
              {shiftCode}
            </span>

            <span
              className={cn(
                "px-2 py-[2px] border text-xs flex items-center gap-1 rounded-none",
                badge.className,
              )}
            >
              <StatusIcon className="w-4 h-4" />
              {badge.label}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{teamName}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
            <span className="text-muted-foreground">/</span>
            <span className="truncate">{site}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton
              title="Team Members"
              onClick={() => onRowAction("members", row)}
            >
              <UsersRound className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Assignments PDF"
              onClick={() => onRowAction("listpdf", row)}
            >
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Edit assignment"
              onClick={() => onRowAction("edit", row)}
            >
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="Clone assignment"
              onClick={() => onRowAction("clone", row)}
            >
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton
              title="End assignment"
              onClick={() => onRowAction("end", row)}
            >
              <Power className="w-4 h-4" />
            </IconButton>

            <IconButton
              danger
              title="Delete assignment"
              onClick={() => onRowAction("delete", row)}
            >
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span className="text-xs text-muted-foreground">
            Members:{" "}
            <span className="text-foreground font-medium">
              {members.length}
            </span>
          </span>
        </div>
      </div>

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <GitMerge className="w-4 h-4" />
            <span>
              Shift:{" "}
              <span className="text-foreground font-medium">
                {shiftName} ({inTime}-{outTime})
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Effective:{" "}
              <span className="text-foreground font-medium">{from}</span>
              {to ? (
                <>
                  <span className="text-muted-foreground"> → </span>
                  <span className="text-foreground font-medium">{to}</span>
                </>
              ) : null}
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
            {teamCode} → {shiftCode}
          </span>
          <span className="whitespace-nowrap">
            <MapPin className="w-4 h-4 inline-block mr-1" />
            {site}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ShiftAssignmentsGrid({
  onRowAction,
  selectedRow,
  rows,
  onListContextChange,
  onRequestListPdf,
}: {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
  onListContextChange?: (rows: RowData[], filterLabel: string) => void;
  onRequestListPdf?: (rows: RowData[], filterLabel: string) => void;
}) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [state, setState] = useState<
    "ALL" | "ACTIVE" | "UPCOMING" | "EXPIRED" | "INACTIVE"
  >("ALL");
  const [bu, setBu] = useState<string>("ALL");
  const [team, setTeam] = useState<string>("ALL");
  const [shift, setShift] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const st = deriveState(r);

      if (state === "ACTIVE" && st !== "active") return false;
      if (state === "UPCOMING" && st !== "upcoming") return false;
      if (state === "EXPIRED" && st !== "expired") return false;
      if (state === "INACTIVE" && st !== "inactive") return false;

      if (bu !== "ALL" && String((r as any).businessUnit || "") !== bu)
        return false;
      if (team !== "ALL" && String((r as any).teamCode || "") !== team)
        return false;
      if (shift !== "ALL" && String((r as any).shiftCode || "") !== shift)
        return false;

      if (!q) return true;

      const hay = [
        (r as any).teamCode,
        (r as any).teamName,
        (r as any).shiftCode,
        (r as any).shiftName,
        (r as any).businessUnit,
        (r as any).site,
        (r as any).effectiveFrom,
        (r as any).effectiveTo,
        (r as any).notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, state, bu, team, shift]);

  const filterLabel = useMemo(() => {
    const a =
      state === "ALL"
        ? "All"
        : state === "ACTIVE"
          ? "Active"
          : state === "UPCOMING"
            ? "Upcoming"
            : state === "EXPIRED"
              ? "Expired"
              : "Inactive";
    const b = bu === "ALL" ? "All BU" : bu;
    const c = team === "ALL" ? "All Teams" : team;
    const d = shift === "ALL" ? "All Shifts" : shift;
    return `${a} • ${b} • ${c} • ${d}`;
  }, [state, bu, team, shift]);

  useEffect(() => {
    onListContextChange?.(filtered, filterLabel);
  }, [filtered, filterLabel, onListContextChange]);

  const buOptions = useMemo(() => {
    const all = Array.from(
      new Set(
        data.map((r) => String((r as any).businessUnit || "")).filter(Boolean),
      ),
    );
    return all.length ? all : ["Corporate", "Operations", "Manufacturing"];
  }, [data]);

  const endAssignment = (row: RowData) => {
    const label = `${String((row as any).teamCode || "")} → ${String((row as any).shiftCode || "")}`;

    showConfirmToast({
      title: "End assignment?",
      message: `End ${label} effective today (${ymdToday()})?`,
      yesLabel: "Yes, end",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success("Assignment ended (dummy).");
      },
    });
  };

  const deleteAssignment = (row: RowData) => {
    const label = `${String((row as any).teamCode || "")} → ${String((row as any).shiftCode || "")}`;

    showConfirmToast({
      title: "Delete assignment?",
      message: `Delete ${label}?`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success("Assignment deleted (dummy).");
      },
    });
  };

  const handleCardAction = (action: string, row: RowData) => {
    if (action === "end") return endAssignment(row);
    if (action === "delete") return deleteAssignment(row);
    if (action === "listpdf") return onRequestListPdf?.(filtered, filterLabel);
    return onRowAction(action, row);
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team, shift, BU, site…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(
              ["ALL", "ACTIVE", "UPCOMING", "EXPIRED", "INACTIVE"] as const
            ).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setState(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  state === k
                    ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                    : "text-muted-foreground",
                )}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none flex items-center gap-2 flex-wrap">
            <select
              value={bu}
              onChange={(e) => setBu(e.target.value)}
              className="bg-transparent outline-none text-xs"
            >
              <option value="ALL">All BU</option>
              {buOptions.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>

            <select
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="bg-transparent outline-none text-xs"
            >
              <option value="ALL">All Teams</option>
              {TEAMS.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.code}
                </option>
              ))}
            </select>

            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="bg-transparent outline-none text-xs"
            >
              <option value="ALL">All Shifts</option>
              {SHIFTS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code}
                </option>
              ))}
            </select>

            <IconButton
              title="Assignments PDF"
              onClick={() => onRequestListPdf?.(filtered, filterLabel)}
            >
              <FileText className="w-4 h-4" />
            </IconButton>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          assignments.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r) => {
            const active = !!(selectedRow && selectedRow.id === r.id);
            return (
              <ShiftAssignmentCard
                key={r.id as React.Key}
                row={r}
                active={active}
                onRowAction={(a, row) => handleCardAction(a, row)}
              />
            );
          })}
        </div>

        {!filtered.length ? (
          <div className="text-xs text-muted-foreground text-center py-10 border bg-[hsl(var(--card))] rounded-none mt-3">
            No assignments found.
          </div>
        ) : null}
      </div>
    </div>
  );
}

(ShiftAssignmentsGrid as any).formMeta = shiftAssignmentsGridMeta;
