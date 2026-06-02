"use client";

import React, { useMemo } from "react";
import ResponsiveDataTable from "@/compos/other/ResponsiveDataTable";
import { Check, Eye, NotebookText, RotateCcw, X } from "lucide-react";
import type { SubmittedDocRow } from "../types";

function fmt(v: string) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = s.includes("T") ? new Date(s) : new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function SubmittedDocsTable({
  rows,
  onReview,
  onApprove,
  onReject,
  onRevert,
  onActivity,
}: {
  rows: SubmittedDocRow[];
  onReview: (row: SubmittedDocRow) => void;
  onApprove: (row: SubmittedDocRow) => void;
  onReject: (row: SubmittedDocRow) => void;
  onRevert: (row: SubmittedDocRow) => void;
  onActivity: (row: SubmittedDocRow) => void;
}) {
  const cols = useMemo(() => {
    return [
      {
        key: "title",
        header: "Document",
        label: "Document",
        kind: "twoLine" as const,
        primary: (r: SubmittedDocRow) => r.title,
        secondary: [
          (r: SubmittedDocRow) => `Subtitle: ${r.subtitle || "—"}`,
          (r: SubmittedDocRow) => `Topic: ${r.menu_code}`,
        ],
      },
      {
        key: "meta",
        header: "Meta",
        label: "Meta",
        kind: "twoLine" as const,
        primary: (r: SubmittedDocRow) => `Version: ${r.version_no ?? "—"} • Status: submitted`,
        secondary: [
          (r: SubmittedDocRow) => `Created By: ${r.created_by_name || "—"}`,
          (r: SubmittedDocRow) => `Created: ${fmt(r.created_dt)}`,
        ],
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions" as const },
    ];
  }, []);

  const actions = useMemo(() => {
    return [
      { key: "review", label: "Review", icon: Eye, type: "icon" as const, onClick: (r: SubmittedDocRow) => onReview(r) },
      { key: "approve", label: "Approve", icon: Check, type: "icon" as const, onClick: (r: SubmittedDocRow) => onApprove(r) },
      { key: "reject", label: "Reject", icon: X, type: "icon" as const, onClick: (r: SubmittedDocRow) => onReject(r) },
      { key: "revert", label: "Revert", icon: RotateCcw, type: "icon" as const, onClick: (r: SubmittedDocRow) => onRevert(r) },
      { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: SubmittedDocRow) => onActivity(r) },
    ];
  }, [onReview, onApprove, onReject, onRevert, onActivity]);

  return (
    <ResponsiveDataTable<SubmittedDocRow>
      rows={rows || []}
      columns={cols as any}
      actions={actions as any}
      rowKey={(r) => String(r.help_doc_uuid)}
      emptyText="No submitted documents."
      showSerial
    />
  );
}