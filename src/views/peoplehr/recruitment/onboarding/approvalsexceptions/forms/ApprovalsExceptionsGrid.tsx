// peoplehr/recruitment/onboarding/approvalsexceptions/forms/ApprovalsExceptionsGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import {
  Search,
  FileText,
  SquareArrowOutUpRight,
  BadgeCheck,
  BadgeX,
  Info,
  ShieldAlert,
  Clock4,
  User,
  Building2,
  ClipboardList,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

export const approvalsExceptionsGridMeta = {
  title: "Approvals & Exceptions",
  subtitle: "Operational queue: approve requests or grant exceptions during onboarding.",
};

type Props = {
  selectedRow: RowData | null;
  onSelect?: (row: RowData | null) => void;
  onOpen: (row: RowData) => void;
  onViewPdf: (row: RowData) => void;
  rows?: RowData[];
};

type ReqStatus = "PENDING" | "APPROVED" | "REJECTED";
type ReqType = "APPROVAL" | "EXCEPTION";
type Priority = "LOW" | "MEDIUM" | "HIGH";

const DUMMY: RowData[] = [
  {
    id: 1,
    reqNo: "AEX-2025-0102",
    type: "EXCEPTION",
    status: "PENDING",
    priority: "HIGH",
    category: "Document Waiver",
    caseNo: "ONB-2025-0018",
    candidateName: "Aarav Sharma",
    businessUnit: "Corporate",
    requestedBy: "HR Ops",
    requestedOn: "2025-01-12 10:20",
    approverRole: "HR Manager",
    subject: "Allow joining without original education certificates",
    reason: "Originals will be provided within 10 days due to university delay.",
    dueBy: "2025-01-13",
  },
  {
    id: 2,
    reqNo: "AEX-2025-0110",
    type: "APPROVAL",
    status: "PENDING",
    priority: "MEDIUM",
    category: "Joining Date Change",
    caseNo: "ONB-2025-0031",
    candidateName: "Neha Verma",
    businessUnit: "Operations",
    requestedBy: "Ops HR",
    requestedOn: "2025-01-15 14:05",
    approverRole: "Business Head",
    subject: "Approve joining date change to 2025-01-22",
    reason: "Travel constraints; required clearances delayed.",
    dueBy: "2025-01-16",
  },
  {
    id: 3,
    reqNo: "AEX-2024-0921",
    type: "EXCEPTION",
    status: "APPROVED",
    priority: "LOW",
    category: "IT Access",
    caseNo: "ONB-2024-0199",
    candidateName: "Legacy Case",
    businessUnit: "All Units",
    requestedBy: "IT Admin",
    requestedOn: "2024-07-29 09:30",
    approverRole: "CISO",
    subject: "Temporary laptop access (7 days)",
    reason: "Asset issuance pending; allow limited access.",
    dueBy: "2024-07-30",
    decision: "APPROVED",
    decidedBy: "CISO",
    decidedOn: "2024-07-29 12:10",
    decisionRemarks: "Allowed for 7 days; enforce MFA.",
  },
];

function statusPill(s?: string) {
  const v = String(s || "").toUpperCase() as ReqStatus;
  if (v === "APPROVED") return { label: "Approved", icon: BadgeCheck, cls: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5" };
  if (v === "REJECTED") return { label: "Rejected", icon: BadgeX, cls: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5" };
  return { label: "Pending", icon: Clock4, cls: "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5" };
}

function priorityPill(p?: string) {
  const v = String(p || "").toUpperCase() as Priority;
  if (v === "HIGH") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (v === "MEDIUM") return "border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

export default function ApprovalsExceptionsGrid({ selectedRow, onSelect, onOpen, onViewPdf, rows }: Props) {
  const data = rows?.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | ReqStatus>("ALL");
  const [type, setType] = useState<"ALL" | ReqType>("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = String(r.status || "").toUpperCase() as ReqStatus;
      const t = String(r.type || "").toUpperCase() as ReqType;

      if (status !== "ALL" && s !== status) return false;
      if (type !== "ALL" && t !== type) return false;

      if (!q) return true;
      const hay = [
        r.reqNo,
        r.type,
        r.status,
        r.priority,
        r.category,
        r.caseNo,
        r.candidateName,
        r.businessUnit,
        r.requestedBy,
        r.subject,
        r.reason,
        r.approverRole,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status, type]);

  const quickDecision = (row: RowData, decision: "APPROVED" | "REJECTED") => {
    const reqNo = String((row.reqNo as any) || "this request");
    showConfirmToast({
      title: `${decision === "APPROVED" ? "Approve" : "Reject"} Request?`,
      message: `Confirm to ${decision === "APPROVED" ? "approve" : "reject"} ${reqNo}.`,
      yesLabel: decision === "APPROVED" ? "Approve" : "Reject",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success(`Marked as ${decision}. (dummy)`);
      },
    });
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
              placeholder="Search req, case, candidate…"
              className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((k) => (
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
            {(["ALL", "APPROVAL", "EXCEPTION"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setType(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  type === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> requests.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((r) => {
            const active = selectedRow?.id === r.id;
            const st = statusPill(String(r.status || "PENDING"));
            const StIcon = st.icon;

            const stop = (e: React.MouseEvent) => e.stopPropagation();

            return (
              <div
                key={String(r.id)}
                className={cn(
                  "border bg-[hsl(var(--card))] rounded-none cursor-pointer select-none",
                  active ? "border-[hsl(var(--primary))] border-l-[8px] pl-3" : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
                )}
                onClick={() => {
                  onSelect?.(r);
                  onOpen(r);
                }}
              >
                <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                      <span className="font-semibold">{String(r.reqNo || "—")}</span>
                      <span className="border px-2 py-[2px] rounded-none">{String(r.type || "—")}</span>
                      <span className={cn("border px-2 py-[2px] rounded-none", priorityPill(String(r.priority || "")))}>
                        {String(r.priority || "—")}
                      </span>
                      <span className={cn("border px-2 py-[2px] rounded-none inline-flex items-center gap-1", st.cls)}>
                        <StIcon className="w-4 h-4" />
                        {st.label}
                      </span>
                    </div>

                    <div className="mt-1 text-sm font-semibold truncate">{String(r.subject || "—")}</div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <ClipboardList className="w-4 h-4" />
                      <span className="truncate">
                        {String(r.caseNo || "—")} • {String(r.candidateName || "—")}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <Building2 className="w-4 h-4" />
                      <span className="truncate">{String(r.businessUnit || "—")}</span>
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <User className="w-4 h-4" />
                      <span className="truncate">
                        Requested by <span className="text-foreground font-medium">{String(r.requestedBy || "—")}</span> • Due{" "}
                        <span className="text-foreground font-medium">{String(r.dueBy || "—")}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2" onClick={stop}>
                    <div className="flex gap-1 flex-wrap justify-end">
                      <IconButton title="Open PDF" onClick={() => onViewPdf(r)}>
                        <FileText className="w-4 h-4" />
                      </IconButton>
                      <IconButton title="Open Review" onClick={() => onOpen(r)}>
                        <SquareArrowOutUpRight className="w-4 h-4" />
                      </IconButton>
                    </div>

                    {String(r.status || "").toUpperCase() === "PENDING" ? (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          className="border px-2 py-1 text-xs rounded-none hover:border-green-600 hover:text-green-600"
                          onClick={() => quickDecision(r, "APPROVED")}
                          title="Quick approve"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="border px-2 py-1 text-xs rounded-none hover:border-red-600 hover:text-red-600"
                          onClick={() => quickDecision(r, "REJECTED")}
                          title="Quick reject"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Info className="w-4 h-4" />
                        Closed
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-3 py-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="line-clamp-2">{String(r.reason || "—")}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

(ApprovalsExceptionsGrid as any).formMeta = approvalsExceptionsGridMeta;
