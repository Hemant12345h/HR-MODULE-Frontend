// peoplehr/recruitment/onboarding/onboardingcases/forms/OnboardingCasesGrid.tsx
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
  BadgeInfo,
  Briefcase,
  Target,
  Layers,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const onboardingCasesGridMeta = {
  title: "Onboarding Cases",
  subtitle: "Operational cases per hire. Assign templates and track progress.",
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
    stage: "PRE_JOINING",
    businessUnit: "Corporate",
    caseNo: "ONB-2025-0018",
    candidateName: "Aarav Sharma",
    position: "Software Engineer",
    joiningDate: "2025-02-10",
    manager: "Prakash S.",
    hrOwner: "HR Ops",
    progress: 42,
    templates: {
      checklist: "PJC-0007",
      formalities: "JF-001",
      induction: "IND-0007",
      probation: "PROB-0010",
    },
    notes: "Waiting for education certificates + bank details.",
  },
  {
    id: 2,
    status: "active",
    stage: "JOINING_DAY",
    businessUnit: "Operations",
    caseNo: "ONB-2025-0031",
    candidateName: "Neha Verma",
    position: "Field Supervisor",
    joiningDate: "2025-01-20",
    manager: "Ops Head",
    hrOwner: "Ops HR",
    progress: 78,
    templates: {
      checklist: "PJC-0011",
      formalities: "JF-OPS-01",
      induction: "IND-0014",
      probation: "PROB-0022",
    },
    notes: "Joining formalities scheduled. Safety induction pending.",
  },
  {
    id: 3,
    status: "inactive",
    stage: "CLOSED",
    businessUnit: "All Units",
    caseNo: "ONB-2024-0199",
    candidateName: "Legacy Case (Archive)",
    position: "—",
    joiningDate: "2024-08-01",
    manager: "—",
    hrOwner: "—",
    progress: 100,
    templates: {
      checklist: "PJC-ARCH-02",
      formalities: "—",
      induction: "IND-ARCH-02",
      probation: "PROB-ARCH-01",
    },
    notes: "For audit only.",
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

function stagePill(stage?: string) {
  const s = String(stage || "").toUpperCase();
  const base = "border px-2 py-[2px] text-xs rounded-none";
  if (s === "PRE_JOINING") return { label: "Pre-Joining", cls: `${base} border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5` };
  if (s === "JOINING_DAY") return { label: "Joining Day", cls: `${base} border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5` };
  if (s === "INDUCTION") return { label: "Induction", cls: `${base} border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5` };
  if (s === "PROBATION") return { label: "Probation", cls: `${base} border-violet-600 text-violet-700 dark:text-violet-400 bg-violet-500/5` };
  if (s === "CLOSED") return { label: "Closed", cls: `${base} border-[hsl(var(--border))] text-muted-foreground bg-transparent` };
  return { label: stage || "—", cls: `${base} border-[hsl(var(--border))] text-muted-foreground bg-transparent` };
}

function CaseCard({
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

  const code = (row.caseNo as string) || "—";
  const name = (row.candidateName as string) || "Unnamed";
  const bu = (row.businessUnit as string) || "BU not set";
  const pos = (row.position as string) || "—";
  const jd = (row.joiningDate as string) || "—";
  const mgr = (row.manager as string) || "—";
  const hr = (row.hrOwner as string) || "—";
  const pr = Number((row.progress as any) ?? 0);
  const notes = (row.notes as string) || "";
  const stage = stagePill(row.stage as string | undefined);

  const t = (row as any)?.templates || {};
  const checklist = String(t.checklist || "—");
  const formalities = String(t.formalities || "—");
  const induction = String(t.induction || "—");
  const probation = String(t.probation || "—");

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
            <span className={stage.cls}>{stage.label}</span>
            <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
              <Target className="w-4 h-4" />
              {Number.isFinite(pr) ? `${Math.max(0, Math.min(100, pr))}%` : "—"}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
            <span className="text-muted-foreground">•</span>
            <Briefcase className="w-4 h-4" />
            <span className="truncate">{pos}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1 flex-wrap justify-end">
            <IconButton title="Open case PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit case" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone case" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete case" onClick={() => onRowAction("delete", row)}>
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
            <CalendarClock className="w-4 h-4" />
            <span>
              Joining Date: <span className="text-foreground font-medium">{jd}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="w-4 h-4" />
            <span className="truncate">
              Manager: <span className="text-foreground font-medium">{mgr}</span>
              <span className="text-muted-foreground"> • HR: </span>
              <span className="text-foreground font-medium">{hr}</span>
            </span>
          </div>

          <div className="flex items-start gap-2 text-muted-foreground">
            <Layers className="w-4 h-4 mt-[2px]" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <span className="border px-2 py-[2px] rounded-none">Checklist: <span className="text-foreground font-medium">{checklist}</span></span>
                <span className="border px-2 py-[2px] rounded-none">Formalities: <span className="text-foreground font-medium">{formalities}</span></span>
                <span className="border px-2 py-[2px] rounded-none">Induction: <span className="text-foreground font-medium">{induction}</span></span>
                <span className="border px-2 py-[2px] rounded-none">Probation: <span className="text-foreground font-medium">{probation}</span></span>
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
            Candidate: <span className="text-foreground font-medium">{name}</span>
          </span>
          <span className="whitespace-nowrap">
            Progress: <span className="text-foreground font-medium">{Number.isFinite(pr) ? `${pr}%` : "—"}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingCasesGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [stage, setStage] = useState<"ALL" | "PRE_JOINING" | "JOINING_DAY" | "INDUCTION" | "PROBATION" | "CLOSED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const st = String((r.stage as any) || "").toUpperCase();
      if (stage !== "ALL" && st !== stage) return false;

      if (!q) return true;

      const t = (r as any)?.templates || {};
      const hay = [
        r.caseNo,
        r.candidateName,
        r.position,
        r.businessUnit,
        r.joiningDate,
        r.manager,
        r.hrOwner,
        r.stage,
        r.progress,
        t.checklist,
        t.formalities,
        t.induction,
        t.probation,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, stage]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case, candidate, template…"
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

          <div className="flex items-center gap-1 flex-wrap">
            {(["ALL", "PRE_JOINING", "JOINING_DAY", "INDUCTION", "PROBATION", "CLOSED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setStage(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  stage === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> cases.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <CaseCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(OnboardingCasesGrid as any).formMeta = onboardingCasesGridMeta;
