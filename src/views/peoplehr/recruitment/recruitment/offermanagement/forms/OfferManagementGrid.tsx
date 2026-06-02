// peoplehr/recruitment/recruitment/offermanagement/OfferManagementGrid.tsx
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
  Handshake,
  ShieldCheck,
  Ban,
  IndianRupee,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const offerManagementGridMeta = {
  title: "Offer Management",
  subtitle: "Create, approve, send, track acceptance and joining.",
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
    offerCode: "OFF-00031",
    candidateCode: "CAND-00021",
    candidateName: "Rohit Verma",
    reqCode: "JR-IT-2025-001",
    role: "React / TS Developer",
    ctc: "12 LPA",
    currency: "INR",
    joiningDate: "2026-01-10",
    sentOn: "2025-12-20",
    offerState: "Sent",
    acceptanceState: "Pending",
    approver: "HR Head",
    notes: "Offer email sent. Await acceptance.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    offerCode: "OFF-00036",
    candidateCode: "CAND-00034",
    candidateName: "Sangeeta Nair",
    reqCode: "JR-OPS-2025-004",
    role: "Maintenance Supervisor",
    ctc: "8.5 LPA",
    currency: "INR",
    joiningDate: "2026-01-05",
    sentOn: "2025-12-18",
    offerState: "Approved",
    acceptanceState: "Accepted",
    approver: "Ops Director",
    notes: "Accepted. Prepare onboarding.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    offerCode: "OFF-ARCH-002",
    candidateCode: "CAND-ARCH-009",
    candidateName: "Archived Candidate",
    reqCode: "—",
    role: "—",
    ctc: "—",
    currency: "INR",
    joiningDate: "—",
    sentOn: "—",
    offerState: "Withdrawn",
    acceptanceState: "—",
    approver: "—",
    notes: "Audit only.",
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

function offerTone(state?: string) {
  const v = (state || "").toLowerCase();
  if (v.includes("draft")) return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
  if (v.includes("approved")) return "border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-500/5";
  if (v.includes("sent")) return "border-yellow-600 text-yellow-700 dark:text-yellow-400 bg-yellow-500/5";
  if (v.includes("joined")) return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (v.includes("withdraw")) return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function acceptTone(state?: string) {
  const v = (state || "").toLowerCase();
  if (v.includes("accepted")) return "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5";
  if (v.includes("rejected")) return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  if (v.includes("pending")) return "border-yellow-600 text-yellow-700 dark:text-yellow-400 bg-yellow-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function OfferCard({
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

  const code = (row.offerCode as string) || "—";
  const bu = (row.businessUnit as string) || "BU not set";

  const cand = (row.candidateName as string) || "—";
  const candCode = (row.candidateCode as string) || "—";

  const req = (row.reqCode as string) || "—";
  const role = (row.role as string) || "—";

  const ctc = (row.ctc as string) || "—";
  const curr = (row.currency as string) || "INR";
  const joining = (row.joiningDate as string) || "—";
  const sentOn = (row.sentOn as string) || "—";

  const offerState = (row.offerState as string) || "—";
  const acceptanceState = (row.acceptanceState as string) || "—";
  const approver = (row.approver as string) || "—";

  const notes = (row.notes as string) || "";
  const def = ((row.defaultOffer as string) || "no").toLowerCase() === "yes";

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

            <span className={cn("border px-2 py-[2px] text-xs rounded-none flex items-center gap-1", offerTone(offerState))}>
              <Handshake className="w-4 h-4" />
              {offerState}
            </span>

            <span className={cn("border px-2 py-[2px] text-xs rounded-none", acceptTone(acceptanceState))}>
              {acceptanceState}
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
          <div className="flex gap-1 flex-wrap justify-end">
            <IconButton title="Open offer PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit offer" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone offer" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Withdraw offer" onClick={() => onRowAction("withdraw", row)}>
              <Ban className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete offer" onClick={() => onRowAction("delete", row)}>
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
            <IndianRupee className="w-4 h-4" />
            <span>
              CTC: <span className="text-foreground font-medium">{ctc}</span> <span className="text-muted-foreground">({curr})</span>
              <span className="text-muted-foreground"> • Approver: </span>
              <span className="text-foreground font-medium">{approver}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="w-4 h-4" />
            <span>
              Sent On: <span className="text-foreground font-medium">{sentOn}</span>
              <span className="text-muted-foreground"> • Joining: </span>
              <span className="text-foreground font-medium">{joining}</span>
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
            Offer: <span className="text-foreground font-medium">{offerState}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function OfferManagementGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [offerState, setOfferState] = useState<"ALL" | "DRAFT" | "APPROVED" | "SENT" | "JOINED" | "WITHDRAWN">("ALL");
  const [accept, setAccept] = useState<"ALL" | "PENDING" | "ACCEPTED" | "REJECTED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const os = ((r.offerState as string) || "").toLowerCase();
      if (offerState === "DRAFT" && !os.includes("draft")) return false;
      if (offerState === "APPROVED" && !os.includes("approved")) return false;
      if (offerState === "SENT" && !os.includes("sent")) return false;
      if (offerState === "JOINED" && !os.includes("joined")) return false;
      if (offerState === "WITHDRAWN" && !os.includes("withdraw")) return false;

      const ac = ((r.acceptanceState as string) || "").toLowerCase();
      if (accept === "PENDING" && !ac.includes("pending")) return false;
      if (accept === "ACCEPTED" && !ac.includes("accepted")) return false;
      if (accept === "REJECTED" && !ac.includes("reject")) return false;

      if (!q) return true;

      const hay = [
        r.offerCode,
        r.candidateCode,
        r.candidateName,
        r.reqCode,
        r.role,
        r.ctc,
        r.currency,
        r.joiningDate,
        r.sentOn,
        r.offerState,
        r.acceptanceState,
        r.approver,
        r.notes,
        r.businessUnit,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, offerState, accept]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search offer, candidate, req, state…"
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
            {(["ALL", "DRAFT", "APPROVED", "SENT", "JOINED", "WITHDRAWN"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setOfferState(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  offerState === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            {(["ALL", "PENDING", "ACCEPTED", "REJECTED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setAccept(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  accept === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> offers.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <OfferCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(OfferManagementGrid as any).formMeta = offerManagementGridMeta;
