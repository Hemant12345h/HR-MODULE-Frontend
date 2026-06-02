// peoplehr/onboarding/prechecklist/PreChecklistGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  FileText,
  SquareArrowOutUpRight,
  ClipboardCheck,
  BadgeCheck,
  BadgeX,
  Info,
  Building2,
  CalendarClock,
  User,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const preChecklistGridMeta = {
  title: "Pre-Joining Checklist Tracker",
  subtitle: "Candidate-wise checklist execution (docs, compliance, IT access) until joining date.",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "inprogress", // open | inprogress | completed | closed
    businessUnit: "Corporate",
    execCode: "PJE-00021",
    offerCode: "OFF-0098",
    candidateCode: "CAND-2102",
    candidateName: "Ravi Kumar",
    owner: "HR Ops",
    joiningDate: "2026-01-10",
    templateCode: "PJC-0007",
    templateName: "Corporate – Standard Joiner",
    totalItems: 12,
    doneItems: 7,
    mandatoryTotal: 9,
    mandatoryDone: 6,
    updatedOn: "2025-12-21",
    isDefaultTemplate: "yes",
    notes: "Pending bank details + address proof verification.",
  },
  {
    id: 2,
    status: "open",
    businessUnit: "Operations",
    execCode: "PJE-00022",
    offerCode: "OFF-0101",
    candidateCode: "CAND-2188",
    candidateName: "Anita Sharma",
    owner: "Ops HR",
    joiningDate: "2026-01-03",
    templateCode: "PJC-0011",
    templateName: "Ops – Field Staff",
    totalItems: 15,
    doneItems: 2,
    mandatoryTotal: 11,
    mandatoryDone: 1,
    updatedOn: "2025-12-20",
    isDefaultTemplate: "no",
    notes: "",
  },
  {
    id: 3,
    status: "completed",
    businessUnit: "Corporate",
    execCode: "PJE-00018",
    offerCode: "OFF-0087",
    candidateCode: "CAND-1981",
    candidateName: "Rohit Verma",
    owner: "HR Ops",
    joiningDate: "2025-12-28",
    templateCode: "PJC-0007",
    templateName: "Corporate – Standard Joiner",
    totalItems: 12,
    doneItems: 12,
    mandatoryTotal: 9,
    mandatoryDone: 9,
    updatedOn: "2025-12-18",
    isDefaultTemplate: "yes",
    notes: "All mandatory items verified.",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "open") return { label: "Open", icon: Info, className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
  if (s === "inprogress") return { label: "In Progress", icon: ClipboardCheck, className: "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5" };
  if (s === "completed") return { label: "Completed", icon: BadgeCheck, className: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (s === "closed") return { label: "Closed", icon: BadgeX, className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };
  return { label: status || "Unknown", icon: Info, className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function pct(done: any, total: any) {
  const d = Number(done ?? 0);
  const t = Number(total ?? 0);
  if (!t || !Number.isFinite(d) || !Number.isFinite(t)) return 0;
  const p = Math.round((d / t) * 100);
  return Math.max(0, Math.min(100, p));
}

function ChecklistExecCard({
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

  const code = (row.execCode as string) || "—";
  const name = (row.candidateName as string) || "Candidate";
  const candCode = (row.candidateCode as string) || "—";
  const bu = (row.businessUnit as string) || "BU not set";
  const owner = (row.owner as string) || "—";
  const joining = (row.joiningDate as string) || "—";
  const offer = (row.offerCode as string) || "—";
  const tpl = `${String(row.templateCode || "—")} • ${String(row.templateName || "Template")}`;
  const notes = (row.notes as string) || "";

  const total = row.totalItems as any;
  const done = row.doneItems as any;
  const mTot = row.mandatoryTotal as any;
  const mDone = row.mandatoryDone as any;

  const p1 = pct(done, total);
  const p2 = pct(mDone, mTot);

  const defTpl = String((row.isDefaultTemplate as any) || "no").toLowerCase() === "yes";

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

            {defTpl && (
              <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Default Template
              </span>
            )}
          </div>

          <div className="text-sm font-semibold truncate">
            {name} <span className="text-muted-foreground font-normal">({candCode})</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
            <span className="text-muted-foreground">•</span>
            <span className="truncate">Offer: {offer}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1 flex-wrap justify-end">
            <IconButton title="Open checklist PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Update checklist" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Close checklist" onClick={() => onRowAction("close", row)}>
              <XCircle className="w-4 h-4" />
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
              Owner: <span className="text-foreground font-medium">{owner}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Joining: <span className="text-foreground font-medium">{joining}</span>
            </span>
          </div>

          <div className="text-muted-foreground">
            <div className="truncate">
              Template: <span className="text-foreground font-medium">{tpl}</span>
            </div>

            <div className="mt-2 border p-2 bg-[hsl(var(--background))] rounded-none">
              <div className="flex items-center justify-between gap-2">
                <span>
                  Progress:{" "}
                  <span className="text-foreground font-medium">
                    {Number(done ?? 0)}/{Number(total ?? 0)}
                  </span>
                </span>
                <span className="text-foreground font-medium">{p1}%</span>
              </div>
              <div className="mt-1 h-[6px] border bg-[hsl(var(--background))]">
                <div className="h-full bg-[hsl(var(--primary))]" style={{ width: `${p1}%` }} />
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span>
                  Mandatory:{" "}
                  <span className="text-foreground font-medium">
                    {Number(mDone ?? 0)}/{Number(mTot ?? 0)}
                  </span>
                </span>
                <span className="text-foreground font-medium">{p2}%</span>
              </div>
              <div className="mt-1 h-[6px] border bg-[hsl(var(--background))]">
                <div className="h-full bg-[hsl(var(--primary))]" style={{ width: `${p2}%` }} />
              </div>
            </div>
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
            Exec: <span className="text-foreground font-medium">{code}</span>
          </span>
          <span className="whitespace-nowrap">
            Updated: <span className="text-foreground font-medium">{String(row.updatedOn || "—")}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PreChecklistGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "OPEN" | "INPROGRESS" | "COMPLETED" | "CLOSED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = String((r.status as any) || "").toLowerCase();

      if (status === "OPEN" && s !== "open") return false;
      if (status === "INPROGRESS" && s !== "inprogress") return false;
      if (status === "COMPLETED" && s !== "completed") return false;
      if (status === "CLOSED" && s !== "closed") return false;

      if (!q) return true;

      const hay = [
        r.execCode,
        r.offerCode,
        r.candidateCode,
        r.candidateName,
        r.businessUnit,
        r.owner,
        r.templateCode,
        r.templateName,
        r.joiningDate,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exec, offer, candidate, BU…"
              className="bg-transparent outline-none text-xs w-[380px] max-w-[75vw]"
            />
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(["ALL", "OPEN", "INPROGRESS", "COMPLETED", "CLOSED"] as const).map((k) => (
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
          Showing <span className="font-medium text-foreground">{filtered.length}</span> executions.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return (
              <ChecklistExecCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

(PreChecklistGrid as any).formMeta = preChecklistGridMeta;
