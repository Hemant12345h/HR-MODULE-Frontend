// peoplehr/recruitment/recruitment/interviewsfeedback/InterviewsFeedbackGrid.tsx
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
  BriefcaseBusiness,
  CalendarClock,
  MessageSquareText,
  Star,
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const interviewsFeedbackGridMeta = {
  title: "Interview Feedback",
  subtitle: "Structured evaluation per round: skills, score, recommendation, and notes.",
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
    feedbackCode: "FB-00011",
    candidateCode: "CAND-00021",
    candidateName: "Rohit Verma",
    reqCode: "JR-IT-2025-001",
    role: "React / TS Developer",
    round: "Technical Round 1",
    interviewDate: "2025-12-20",
    interviewer: "Tech Lead – Frontend",
    overallScore: 4.2,
    recommendation: "Proceed",
    notes: "Strong TS, clean component thinking. Needs depth in performance profiling.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    feedbackCode: "FB-00018",
    candidateCode: "CAND-00034",
    candidateName: "Sangeeta Nair",
    reqCode: "JR-OPS-2025-004",
    role: "Maintenance Supervisor",
    round: "Panel Round",
    interviewDate: "2025-12-19",
    interviewer: "Ops Panel",
    overallScore: 3.7,
    recommendation: "Hold",
    notes: "Good experience. Needs clarity on reporting & compliance routines.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    feedbackCode: "FB-ARCH-003",
    candidateCode: "CAND-ARCH-009",
    candidateName: "Archived Candidate",
    reqCode: "—",
    role: "—",
    round: "Archived",
    interviewDate: "—",
    interviewer: "—",
    overallScore: 0,
    recommendation: "Archived",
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

function recoTone(reco?: string) {
  const v = (reco || "").toLowerCase();
  if (v.includes("proceed") || v.includes("hire")) return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (v.includes("hold")) return "border-yellow-600 text-yellow-700 dark:text-yellow-400 bg-yellow-500/5";
  if (v.includes("reject")) return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  if (v.includes("arch")) return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function recoIcon(reco?: string) {
  const v = (reco || "").toLowerCase();
  if (v.includes("proceed") || v.includes("hire")) return ThumbsUp;
  if (v.includes("reject")) return ThumbsDown;
  return MessageSquareText;
}

function scoreLabel(score: number) {
  if (score >= 4.3) return { label: "Strong", cls: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (score >= 3.5) return { label: "OK", cls: "border-yellow-600 text-yellow-700 dark:text-yellow-400 bg-yellow-500/5" };
  if (score > 0) return { label: "Weak", cls: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };
  return { label: "—", cls: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function FeedbackCard({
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

  const code = (row.feedbackCode as string) || "—";
  const bu = (row.businessUnit as string) || "BU not set";

  const cand = (row.candidateName as string) || "—";
  const candCode = (row.candidateCode as string) || "—";

  const req = (row.reqCode as string) || "—";
  const role = (row.role as string) || "—";

  const round = (row.round as string) || "—";
  const date = (row.interviewDate as string) || "—";
  const interviewer = (row.interviewer as string) || "—";

  const score = Number(row.overallScore || 0);
  const scoreTone = scoreLabel(score);

  const reco = (row.recommendation as string) || "—";
  const RecoIcon = recoIcon(reco);

  const notes = (row.notes as string) || "";
  const def = ((row.defaultFeedback as string) || "no").toLowerCase() === "yes";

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

            <span className={cn("border px-2 py-[2px] text-xs rounded-none flex items-center gap-1", recoTone(reco))}>
              <RecoIcon className="w-4 h-4" />
              {reco}
            </span>

            <span className={cn("border px-2 py-[2px] text-xs rounded-none flex items-center gap-1", scoreTone.cls)}>
              <Star className="w-4 h-4" />
              {score ? score.toFixed(1) : "—"} • {scoreTone.label}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">
            {cand} <span className="text-muted-foreground font-normal">({candCode})</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open feedback PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit feedback" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone feedback" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete feedback" onClick={() => onRowAction("delete", row)}>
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
            <MessageSquareText className="w-4 h-4" />
            <span className="truncate">
              Round: <span className="text-foreground font-medium">{round}</span>
              <span className="text-muted-foreground"> • Interviewer: </span>
              <span className="text-foreground font-medium">{interviewer}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Interview Date: <span className="text-foreground font-medium">{date}</span>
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
            Candidate: <span className="text-foreground font-medium">{cand}</span>
          </span>
          <span className="whitespace-nowrap">
            Round: <span className="text-foreground font-medium">{round}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function InterviewsFeedbackGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [reco, setReco] = useState<"ALL" | "PROCEED" | "HOLD" | "REJECT" | "ARCHIVED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const rr = ((r.recommendation as string) || "").toLowerCase();
      if (reco === "PROCEED" && !(rr.includes("proceed") || rr.includes("hire"))) return false;
      if (reco === "HOLD" && !rr.includes("hold")) return false;
      if (reco === "REJECT" && !rr.includes("reject")) return false;
      if (reco === "ARCHIVED" && !rr.includes("arch")) return false;

      if (!q) return true;

      const hay = [
        r.feedbackCode,
        r.candidateCode,
        r.candidateName,
        r.reqCode,
        r.role,
        r.round,
        r.interviewDate,
        r.interviewer,
        r.recommendation,
        r.notes,
        r.businessUnit,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, reco]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate, req, round, interviewer…"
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
            {(["ALL", "PROCEED", "HOLD", "REJECT", "ARCHIVED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setReco(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  reco === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> feedback entries.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <FeedbackCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(InterviewsFeedbackGrid as any).formMeta = interviewsFeedbackGridMeta;
