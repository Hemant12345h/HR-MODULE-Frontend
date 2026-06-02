// peoplehr/recruitment/onboarding/inductionorientation/forms/InductionOrientationGrid.tsx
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
  Info,
  Building2,
  CalendarClock,
  User,
  ShieldCheck,
  Presentation,
  Clock4,
  MapPin,
  BadgeInfo,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const inductionOrientationGridMeta = {
  title: "Induction & Orientation",
  subtitle: "Define induction/orientation sessions (agenda, owner, duration, materials).",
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
    sessionCode: "IND-0007",
    sessionTitle: "Company Overview & Culture",
    category: "General",
    durationMins: 60,
    location: "HQ – Training Room 2",
    trainer: "HR Manager",
    effectiveFrom: "2025-01-01",
    notes: "Cover vision, org structure, policies, communication channels.",
    isDefault: "yes",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    sessionCode: "IND-0014",
    sessionTitle: "Safety Induction (Site)",
    category: "Safety",
    durationMins: 90,
    location: "Site – Safety Hall",
    trainer: "Safety Officer",
    effectiveFrom: "2025-04-01",
    notes: "PPE, hazard reporting, emergency procedures, permit-to-work.",
    isDefault: "no",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    sessionCode: "IND-ARCH-02",
    sessionTitle: "Legacy Induction Pack (Archive)",
    category: "Archive",
    durationMins: 45,
    location: "—",
    trainer: "—",
    effectiveFrom: "2023-01-01",
    notes: "For audit only.",
    isDefault: "no",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active")
    return { label: "Active", icon: BadgeCheck, className: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (s === "inactive")
    return { label: "Inactive", icon: BadgeX, className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };
  return { label: status || "Unknown", icon: BadgeInfo, className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function SessionCard({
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

  const code = (row.sessionCode as string) || "—";
  const title = (row.sessionTitle as string) || "Untitled Session";
  const bu = (row.businessUnit as string) || "BU not set";
  const cat = (row.category as string) || "—";
  const trainer = (row.trainer as string) || "—";
  const eff = (row.effectiveFrom as string) || "—";
  const mins = row.durationMins as any;
  const loc = (row.location as string) || "—";
  const notes = (row.notes as string) || "";
  const def = String((row.isDefault as any) || "no").toLowerCase() === "yes";

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active ? "border-[hsl(var(--primary))] border-l-[8px] pl-3" : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", row)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
            <span className="font-semibold">{code}</span>

            {def && (
              <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Default
              </span>
            )}

            <span className="border px-2 py-[2px] text-xs rounded-none">{cat}</span>

            <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
              <Clock4 className="w-4 h-4" />
              {typeof mins === "number" ? `${mins} min` : "—"}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{title}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1 flex-wrap justify-end">
            <IconButton title="Open session PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit session" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone session" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete session" onClick={() => onRowAction("delete", row)}>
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
            <User className="w-4 h-4" />
            <span>
              Trainer: <span className="text-foreground font-medium">{trainer}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span className="truncate">
              Location: <span className="text-foreground font-medium">{loc}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Effective From: <span className="text-foreground font-medium">{eff}</span>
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
            Session: <span className="text-foreground font-medium">{title}</span>
          </span>
          <span className="whitespace-nowrap">
            Duration: <span className="text-foreground font-medium">{typeof mins === "number" ? `${mins}m` : "—"}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function InductionOrientationGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [scope, setScope] = useState<"ALL" | "DEFAULT" | "NONDEFAULT">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const def = String((r.isDefault as any) || "no").toLowerCase() === "yes";
      if (scope === "DEFAULT" && !def) return false;
      if (scope === "NONDEFAULT" && def) return false;

      if (!q) return true;

      const hay = [
        r.sessionCode,
        r.sessionTitle,
        r.businessUnit,
        r.category,
        r.trainer,
        r.location,
        r.durationMins,
        r.effectiveFrom,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, scope]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search session, trainer, location…"
              className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]"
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

          <div className="flex items-center gap-1">
            {(["ALL", "DEFAULT", "NONDEFAULT"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setScope(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  scope === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> sessions.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <SessionCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(InductionOrientationGrid as any).formMeta = inductionOrientationGridMeta;
