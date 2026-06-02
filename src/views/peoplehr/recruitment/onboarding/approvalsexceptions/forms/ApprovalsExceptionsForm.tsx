// peoplehr/recruitment/onboarding/approvalsexceptions/forms/ApprovalsExceptionsForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";
import { CheckCircle2, XCircle, Clock4, User, Building2, ClipboardList, ShieldAlert, FileText } from "lucide-react";

export const formMeta = {
  title: "Review Request",
  subtitle: "Header read-only. Add decision + remarks and save.",
};

type Props = {
  row: RowData;
  onClose?: () => void;
  onViewPdf?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

type Decision = "APPROVED" | "REJECTED" | "NEED_INFO";
type ReqStatus = "PENDING" | "APPROVED" | "REJECTED";

type HistoryItem = {
  _id: string;
  when: string;
  by: string;
  action: string;
  remarks?: string;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `h_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function statusIcon(s: string) {
  const v = String(s || "").toUpperCase() as ReqStatus;
  if (v === "APPROVED") return CheckCircle2;
  if (v === "REJECTED") return XCircle;
  return Clock4;
}

export default function ApprovalsExceptionsForm({ row, onClose, onViewPdf, onTitleChange }: Props) {
  const hdr = useMemo(() => {
    return {
      reqNo: String((row.reqNo as any) || "—"),
      type: String((row.type as any) || "—"),
      status: String((row.status as any) || "PENDING"),
      priority: String((row.priority as any) || "—"),
      category: String((row.category as any) || "—"),
      caseNo: String((row.caseNo as any) || "—"),
      candidateName: String((row.candidateName as any) || "—"),
      businessUnit: String((row.businessUnit as any) || "—"),
      requestedBy: String((row.requestedBy as any) || "—"),
      requestedOn: String((row.requestedOn as any) || "—"),
      approverRole: String((row.approverRole as any) || "—"),
      dueBy: String((row.dueBy as any) || "—"),
      subject: String((row.subject as any) || "—"),
      reason: String((row.reason as any) || ""),
      decision: String((row.decision as any) || ""),
      decidedBy: String((row.decidedBy as any) || ""),
      decidedOn: String((row.decidedOn as any) || ""),
      decisionRemarks: String((row.decisionRemarks as any) || ""),
    };
  }, [row]);

  const [decision, setDecision] = useState<Decision>("APPROVED");
  const [remarks, setRemarks] = useState("");
  const [effectiveUntil, setEffectiveUntil] = useState(""); // optional
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const existing = (row as any)?.history as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      return existing.map((x) => ({
        _id: String(x?._id || uid()),
        when: String(x?.when || ""),
        by: String(x?.by || ""),
        action: String(x?.action || ""),
        remarks: String(x?.remarks || ""),
      }));
    }
    const seed: HistoryItem[] = [
      {
        _id: uid(),
        when: hdr.requestedOn,
        by: hdr.requestedBy,
        action: "Request created",
        remarks: hdr.subject,
      },
    ];
    if (hdr.decision) {
      seed.push({
        _id: uid(),
        when: hdr.decidedOn || "—",
        by: hdr.decidedBy || "—",
        action: `Decision: ${hdr.decision}`,
        remarks: hdr.decisionRemarks || "",
      });
    }
    return seed;
  });

  useEffect(() => {
    onTitleChange?.(`Review – ${hdr.reqNo}`, `${hdr.caseNo} • ${hdr.candidateName} • ${hdr.type}`);
  }, [onTitleChange, hdr.reqNo, hdr.caseNo, hdr.candidateName, hdr.type]);

  useEffect(() => {
    setRemarks("");
    setEffectiveUntil("");
    setDecision("APPROVED");
  }, [row]);

  const SIcon = statusIcon(hdr.status);

  const save = () => {
    if (hdr.status.toUpperCase() !== "PENDING") {
      toast.error("This request is already closed.");
      return;
    }
    if (decision !== "APPROVED" && decision !== "REJECTED" && decision !== "NEED_INFO") {
      toast.error("Select a valid decision.");
      return;
    }
    if (!String(remarks || "").trim() && decision !== "APPROVED") {
      toast.error("Remarks required for Reject / Need Info.");
      return;
    }

    const payload = {
      reqNo: hdr.reqNo,
      decision,
      remarks: String(remarks || "").trim(),
      effectiveUntil: effectiveUntil || null,
    };

    // console.log("Submitting approval/exception decision:", payload);

    setHistory((p) => [
      ...p,
      {
        _id: uid(),
        when: new Date().toISOString().slice(0, 16).replace("T", " "),
        by: "You",
        action: `Decision: ${decision}`,
        remarks: payload.remarks || "",
      },
    ]);

    toast.success("Decision saved. (dummy)");
  };

  const Box = ({ label, value, icon }: { label: string; value: any; icon?: any }) => {
    const I = icon;
    return (
      <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {I ? <I className="w-4 h-4" /> : null}
          <span>{label}</span>
        </div>
        <div className="mt-1 text-xs font-medium text-foreground break-words whitespace-pre-wrap">{String(value ?? "—")}</div>
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-4">
          {/* header */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{hdr.reqNo} • {hdr.subject}</div>
              <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2 flex-wrap">
                <span className="border px-2 py-[2px] rounded-none">{hdr.type}</span>
                <span className="border px-2 py-[2px] rounded-none">{hdr.category}</span>
                <span className="border px-2 py-[2px] rounded-none">{hdr.priority}</span>
                <span className="border px-2 py-[2px] rounded-none inline-flex items-center gap-1">
                  <SIcon className="w-4 h-4" />
                  {hdr.status}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" className="rounded-none h-8 px-3 text-xs" onClick={onViewPdf}>
                <FileText className="w-4 h-4 mr-2" />
                PDF
              </Button>
              <Button variant="outline" className="rounded-none h-8 px-3 text-xs" onClick={onClose}>
                Back
              </Button>
            </div>
          </div>

          {/* read-only info */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-4">
              <Box label="Case" value={`${hdr.caseNo}\n${hdr.candidateName}`} icon={ClipboardList} />
            </div>
            <div className="col-span-12 md:col-span-4">
              <Box label="Business Unit" value={hdr.businessUnit} icon={Building2} />
            </div>
            <div className="col-span-12 md:col-span-4">
              <Box label="Requested" value={`By: ${hdr.requestedBy}\nOn: ${hdr.requestedOn}\nDue: ${hdr.dueBy}`} icon={User} />
            </div>

            <div className="col-span-12">
              <Box label="Reason / Justification" value={hdr.reason || "—"} icon={ShieldAlert} />
            </div>
          </div>

          {/* decision */}
          <div className="border-t pt-4">
            <div className="text-sm font-semibold">Decision</div>
            <div className="mt-3 grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-3">
                <label className="text-xs text-muted-foreground">Decision</label>
                <select
                  value={decision}
                  onChange={(e) => setDecision(e.target.value as Decision)}
                  className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                  disabled={hdr.status.toUpperCase() !== "PENDING"}
                >
                  <option value="APPROVED">Approve</option>
                  <option value="REJECTED">Reject</option>
                  <option value="NEED_INFO">Need Info</option>
                </select>
              </div>

              <div className="col-span-12 md:col-span-3">
                <label className="text-xs text-muted-foreground">Effective Until (optional)</label>
                <input
                  type="date"
                  value={effectiveUntil}
                  onChange={(e) => setEffectiveUntil(e.target.value)}
                  className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                  disabled={hdr.status.toUpperCase() !== "PENDING"}
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <label className="text-xs text-muted-foreground">Remarks</label>
                <input
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Decision notes / conditions / reason…"
                  className="mt-1 w-full border bg-transparent px-2 py-2 text-xs outline-none rounded-none"
                  disabled={hdr.status.toUpperCase() !== "PENDING"}
                />
              </div>
            </div>

            <div className="flex justify-end mt-4 gap-3">
              <Button variant="outline" className="rounded-none" onClick={onClose}>
                Cancel
              </Button>
              <Button className="rounded-none" onClick={save} disabled={hdr.status.toUpperCase() !== "PENDING"}>
                Save Decision
              </Button>
            </div>
          </div>

          {/* history */}
          <div className="border-t pt-4">
            <div className="text-sm font-semibold">History</div>
            <div className="mt-3 border rounded-none overflow-hidden">
              <div className="w-full overflow-auto">
                <table className="w-full border-collapse text-xs">
                  <thead className="bg-[hsl(var(--background))]">
                    <tr>
                      <th className="border p-2 text-left w-[180px]">When</th>
                      <th className="border p-2 text-left w-[160px]">By</th>
                      <th className="border p-2 text-left w-[220px]">Action</th>
                      <th className="border p-2 text-left">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h._id}>
                        <td className="border p-2">{h.when || "—"}</td>
                        <td className="border p-2">{h.by || "—"}</td>
                        <td className="border p-2">{h.action || "—"}</td>
                        <td className="border p-2">{h.remarks || "—"}</td>
                      </tr>
                    ))}
                    {!history.length ? (
                      <tr>
                        <td className="border p-3 text-xs text-muted-foreground" colSpan={4}>
                          No history.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(ApprovalsExceptionsForm as any).formMeta = formMeta;
