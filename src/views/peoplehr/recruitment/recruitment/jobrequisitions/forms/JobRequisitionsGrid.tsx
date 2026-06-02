// peoplehr/recruitment/recruitment/jobrequisitions/JobRequisitionsGrid.tsx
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
  BriefcaseBusiness,
  CalendarClock,
  ShieldCheck,
  UsersRound,
  MapPin,
  Gauge,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const jobRequisitionsGridMeta = {
  title: "Job Requisitions",
  subtitle: "Create and track hiring requests with position lines and approval status.",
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
    reqCode: "JR-IT-2025-001",
    reqTitle: "React / TS Developer",
    department: "IT",
    location: "Hyderabad",
    priority: "High",
    employmentType: "Full-time",
    openings: 3,
    hiringManager: "Ravi Kumar",
    recruiter: "Anita Sharma",
    targetDate: "2026-01-15",
    approval: "In Review",
    defaultReq: "no",
    notes: "ERP front-end expansion for Q4 delivery.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    reqCode: "JR-OPS-2025-004",
    reqTitle: "Maintenance Supervisor",
    department: "Operations",
    location: "Plant-1",
    priority: "Medium",
    employmentType: "Full-time",
    openings: 1,
    hiringManager: "Ops Lead",
    recruiter: "HRBP – Ops",
    targetDate: "2026-02-01",
    approval: "Approved",
    defaultReq: "no",
    notes: "Backfill replacement.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    reqCode: "JR-ARCH-2024-009",
    reqTitle: "Archived Requisition",
    department: "—",
    location: "—",
    priority: "Low",
    employmentType: "—",
    openings: 0,
    hiringManager: "—",
    recruiter: "—",
    targetDate: "—",
    approval: "Archived",
    defaultReq: "no",
    notes: "Archived for audit only.",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active")
    return {
      label: "Active",
      icon: BadgeCheck,
      className: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
    };
  if (s === "inactive")
    return {
      label: "Inactive",
      icon: BadgeX,
      className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5",
    };
  return {
    label: status || "Unknown",
    icon: Info,
    className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function reqApprovalTone(a?: string) {
  const v = (a || "").toLowerCase();
  if (v.includes("approved")) return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (v.includes("review")) return "border-yellow-600 text-yellow-700 dark:text-yellow-400 bg-yellow-500/5";
  if (v.includes("rejected")) return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  if (v.includes("arch")) return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function ReqCard({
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

  const code = (row.reqCode as string) || "—";
  const title = (row.reqTitle as string) || "Untitled Requisition";
  const bu = (row.businessUnit as string) || "BU not set";
  const dept = (row.department as string) || "—";
  const loc = (row.location as string) || "—";
  const pri = (row.priority as string) || "—";
  const emp = (row.employmentType as string) || "—";
  const openings = row.openings as number | undefined;
  const hm = (row.hiringManager as string) || "—";
  const rec = (row.recruiter as string) || "—";
  const target = (row.targetDate as string) || "—";
  const approval = (row.approval as string) || "—";
  const notes = (row.notes as string) || "";
  const def = ((row.defaultReq as string) || "no").toLowerCase() === "yes";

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
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">{code}</span>

            {def && (
              <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Default
              </span>
            )}

            <span className={cn("border px-2 py-[2px] text-xs rounded-none", reqApprovalTone(approval))}>
              {approval}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{title}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open requisition PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit requisition" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone requisition" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete requisition" onClick={() => onRowAction("delete", row)}>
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
            <BriefcaseBusiness className="w-4 h-4" />
            <span>
              Dept: <span className="text-foreground font-medium">{dept}</span>
              <span className="text-muted-foreground"> • Type: </span>
              <span className="text-foreground font-medium">{emp}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>
              Location: <span className="text-foreground font-medium">{loc}</span>
              <span className="text-muted-foreground"> • Priority: </span>
              <span className="text-foreground font-medium">{pri}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <UsersRound className="w-4 h-4" />
            <span>
              Openings: <span className="text-foreground font-medium">{typeof openings === "number" ? openings : 0}</span>
              <span className="text-muted-foreground"> • HM: </span>
              <span className="text-foreground font-medium">{hm}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Gauge className="w-4 h-4" />
            <span>
              Recruiter: <span className="text-foreground font-medium">{rec}</span>
              <span className="text-muted-foreground"> • Target: </span>
              <span className="text-foreground font-medium">{target}</span>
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
          <span className="truncate">Requisition: {title}</span>
          <span className="whitespace-nowrap">
            Target: <span className="text-foreground font-medium">{target}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function JobRequisitionsGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [approval, setApproval] = useState<"ALL" | "DRAFT" | "REVIEW" | "APPROVED" | "REJECTED" | "ARCHIVED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const a = ((r.approval as string) || "").toLowerCase();
      if (approval === "DRAFT" && !a.includes("draft")) return false;
      if (approval === "REVIEW" && !a.includes("review")) return false;
      if (approval === "APPROVED" && !a.includes("approved")) return false;
      if (approval === "REJECTED" && !a.includes("rejected")) return false;
      if (approval === "ARCHIVED" && !a.includes("arch")) return false;

      if (!q) return true;

      const hay = [
        r.reqCode,
        r.reqTitle,
        r.businessUnit,
        r.department,
        r.location,
        r.priority,
        r.employmentType,
        r.hiringManager,
        r.recruiter,
        r.approval,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, approval]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, title, dept, manager…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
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
            {(["ALL", "DRAFT", "REVIEW", "APPROVED", "REJECTED", "ARCHIVED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setApproval(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  approval === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> requisitions.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <ReqCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(JobRequisitionsGrid as any).formMeta = jobRequisitionsGridMeta;
