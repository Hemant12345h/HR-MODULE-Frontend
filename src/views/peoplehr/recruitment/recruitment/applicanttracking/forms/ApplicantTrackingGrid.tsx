// peoplehr/recruitment/recruitment/applicanttracking/ApplicantTrackingGrid.tsx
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
  User,
  Mail,
  Phone,
  BriefcaseBusiness,
  MapPin,
  Target,
  ShieldCheck,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const applicantTrackingGridMeta = {
  title: "Applicant Tracking",
  subtitle: "Track candidates by stage, recruiter ownership, and hiring decision.",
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
    candidateCode: "CAND-00021",
    candidateName: "Rohit Verma",
    email: "rohit.verma@email.com",
    phone: "+91-9876500001",
    reqCode: "JR-IT-2025-001",
    role: "React / TS Developer",
    location: "Hyderabad",
    source: "LinkedIn",
    stage: "Interview",
    decision: "In Progress",
    recruiter: "Anita Sharma",
    notes: "Strong TS. Schedule system design round.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    candidateCode: "CAND-00034",
    candidateName: "Sangeeta Nair",
    email: "sangeeta.nair@email.com",
    phone: "+91-9876500002",
    reqCode: "JR-OPS-2025-004",
    role: "Maintenance Supervisor",
    location: "Plant-1",
    source: "Referral",
    stage: "Offer",
    decision: "Pending Acceptance",
    recruiter: "HRBP – Ops",
    notes: "Offer shared. Await response.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    candidateCode: "CAND-ARCH-009",
    candidateName: "Archived Candidate",
    email: "",
    phone: "",
    reqCode: "—",
    role: "—",
    location: "—",
    source: "—",
    stage: "Archived",
    decision: "Archived",
    recruiter: "—",
    notes: "Audit only.",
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

function stageTone(stage?: string) {
  const v = (stage || "").toLowerCase();
  if (v.includes("applied")) return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
  if (v.includes("screen")) return "border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-500/5";
  if (v.includes("interview")) return "border-yellow-600 text-yellow-700 dark:text-yellow-400 bg-yellow-500/5";
  if (v.includes("offer")) return "border-purple-600 text-purple-700 dark:text-purple-400 bg-purple-500/5";
  if (v.includes("hired")) return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (v.includes("reject")) return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  if (v.includes("arch")) return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function ApplicantCard({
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

  const code = (row.candidateCode as string) || "—";
  const name = (row.candidateName as string) || "Unnamed Candidate";
  const bu = (row.businessUnit as string) || "BU not set";
  const email = (row.email as string) || "—";
  const phone = (row.phone as string) || "—";

  const req = (row.reqCode as string) || "—";
  const role = (row.role as string) || "—";
  const loc = (row.location as string) || "—";
  const src = (row.source as string) || "—";
  const stage = (row.stage as string) || "—";
  const decision = (row.decision as string) || "—";
  const recruiter = (row.recruiter as string) || "—";
  const notes = (row.notes as string) || "";

  const def = ((row.defaultCandidate as string) || "no").toLowerCase() === "yes";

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

            <span className={cn("border px-2 py-[2px] text-xs rounded-none", stageTone(stage))}>{stage}</span>
          </div>

          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open applicant PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit applicant" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone applicant" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete applicant" onClick={() => onRowAction("delete", row)}>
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
            <span className="truncate">
              Req: <span className="text-foreground font-medium">{req}</span>
              <span className="text-muted-foreground"> • Role: </span>
              <span className="text-foreground font-medium">{role}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>
              Location: <span className="text-foreground font-medium">{loc}</span>
              <span className="text-muted-foreground"> • Source: </span>
              <span className="text-foreground font-medium">{src}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Target className="w-4 h-4" />
            <span>
              Decision: <span className="text-foreground font-medium">{decision}</span>
              <span className="text-muted-foreground"> • Recruiter: </span>
              <span className="text-foreground font-medium">{recruiter}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="w-4 h-4" />
            <span className="truncate">{email}</span>
            <span className="text-muted-foreground">•</span>
            <Phone className="w-4 h-4" />
            <span className="truncate">{phone}</span>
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
            Stage: <span className="text-foreground font-medium">{stage}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ApplicantTrackingGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [stage, setStage] = useState<
    "ALL" | "APPLIED" | "SCREENING" | "INTERVIEW" | "OFFER" | "HIRED" | "REJECTED" | "ARCHIVED"
  >("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const st = ((r.stage as string) || "").toLowerCase();
      if (stage === "APPLIED" && !st.includes("applied")) return false;
      if (stage === "SCREENING" && !st.includes("screen")) return false;
      if (stage === "INTERVIEW" && !st.includes("interview")) return false;
      if (stage === "OFFER" && !st.includes("offer")) return false;
      if (stage === "HIRED" && !st.includes("hired")) return false;
      if (stage === "REJECTED" && !st.includes("reject")) return false;
      if (stage === "ARCHIVED" && !st.includes("arch")) return false;

      if (!q) return true;

      const hay = [
        r.candidateCode,
        r.candidateName,
        r.email,
        r.phone,
        r.reqCode,
        r.role,
        r.businessUnit,
        r.department,
        r.location,
        r.source,
        r.stage,
        r.decision,
        r.recruiter,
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
              placeholder="Search candidate, req, stage, recruiter…"
              className="bg-transparent outline-none text-xs w-[340px] max-w-[70vw]"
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
            {(["ALL", "APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED", "REJECTED", "ARCHIVED"] as const).map(
              (k) => (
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
              )
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> applicants.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <ApplicantCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(ApplicantTrackingGrid as any).formMeta = applicantTrackingGridMeta;
