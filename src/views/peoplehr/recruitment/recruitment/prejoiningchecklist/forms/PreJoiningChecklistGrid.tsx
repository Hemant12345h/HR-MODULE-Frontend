// peoplehr/recruitment/recruitment/prejoiningchecklist/PreJoiningChecklistGrid.tsx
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
  ClipboardList,
  BadgeCheck,
  BadgeX,
  Info,
  Building2,
  CalendarClock,
  User,
  ShieldCheck,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const preJoiningChecklistGridMeta = {
  title: "Pre-Joining Checklists",
  subtitle: "Define checklist templates used for document collection & onboarding readiness.",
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
    checklistCode: "PJC-0007",
    checklistName: "Corporate – Standard Joiner",
    category: "General",
    totalItems: 12,
    mandatoryItems: 9,
    owner: "HR Operations",
    effectiveFrom: "2025-01-01",
    notes: "Default for all corporate hires.",
    isDefault: "yes",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    checklistCode: "PJC-0011",
    checklistName: "Ops – Field Staff",
    category: "Operations",
    totalItems: 15,
    mandatoryItems: 11,
    owner: "Ops HR",
    effectiveFrom: "2025-04-01",
    notes: "Includes safety & medical documents.",
    isDefault: "no",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    checklistCode: "PJC-ARCH-02",
    checklistName: "Legacy Template (Archive)",
    category: "Archive",
    totalItems: 8,
    mandatoryItems: 5,
    owner: "—",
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
  return { label: status || "Unknown", icon: Info, className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function ChecklistCard({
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

  const code = (row.checklistCode as string) || "—";
  const name = (row.checklistName as string) || "Unnamed Checklist";
  const bu = (row.businessUnit as string) || "BU not set";
  const cat = (row.category as string) || "—";
  const owner = (row.owner as string) || "—";
  const eff = (row.effectiveFrom as string) || "—";
  const totalItems = row.totalItems as any;
  const mandatoryItems = row.mandatoryItems as any;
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
          </div>

          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1 flex-wrap justify-end">
            <IconButton title="Open checklist PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit checklist" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone checklist" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete checklist" onClick={() => onRowAction("delete", row)}>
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
            <ClipboardList className="w-4 h-4" />
            <span>
              Items: <span className="text-foreground font-medium">{typeof totalItems === "number" ? totalItems : "—"}</span>
              <span className="text-muted-foreground"> • Mandatory: </span>
              <span className="text-foreground font-medium">{typeof mandatoryItems === "number" ? mandatoryItems : "—"}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="w-4 h-4" />
            <span>
              Owner: <span className="text-foreground font-medium">{owner}</span>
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
            Template: <span className="text-foreground font-medium">{name}</span>
          </span>
          <span className="whitespace-nowrap">
            Mandatory: <span className="text-foreground font-medium">{typeof mandatoryItems === "number" ? mandatoryItems : 0}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PreJoiningChecklistGrid({ onRowAction, selectedRow, rows }: Props) {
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
        r.checklistCode,
        r.checklistName,
        r.businessUnit,
        r.category,
        r.owner,
        r.effectiveFrom,
        r.totalItems,
        r.mandatoryItems,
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
              placeholder="Search checklist, BU, owner…"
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
          Showing <span className="font-medium text-foreground">{filtered.length}</span> checklists.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <ChecklistCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(PreJoiningChecklistGrid as any).formMeta = preJoiningChecklistGridMeta;
