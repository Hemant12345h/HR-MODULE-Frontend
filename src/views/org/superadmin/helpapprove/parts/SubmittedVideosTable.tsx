"use client";

import React, { useMemo } from "react";
import ResponsiveDataTable from "@/compos/other/ResponsiveDataTable";
import { Check, Eye, NotebookText, RotateCcw, X } from "lucide-react";
import type { SubmittedVideoRow } from "../types";

function fmt(v: string) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = s.includes("T") ? new Date(s) : new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function SubmittedVideosTable({
  rows,
  onReview,
  onApprove,
  onReject,
  onRevert,
  onActivity,
}: {
  rows: SubmittedVideoRow[];
  onReview: (row: SubmittedVideoRow) => void;
  onApprove: (row: SubmittedVideoRow) => void;
  onReject: (row: SubmittedVideoRow) => void;
  onRevert: (row: SubmittedVideoRow) => void;
  onActivity: (row: SubmittedVideoRow) => void;
}) {
  const cols = useMemo(() => {
    return [
      {
        key: "title",
        header: "Video",
        label: "Video",
        kind: "twoLine" as const,
        primary: (r: SubmittedVideoRow) => r.title,
        secondary: [
          (r: SubmittedVideoRow) => `${r.video_source_type} • Topic: ${r.menu_code}`,
          (r: SubmittedVideoRow) => `Subtitle: ${r.subtitle || "—"}`,
        ],
      },
      {
        key: "meta",
        header: "Meta",
        label: "Meta",
        kind: "twoLine" as const,
        primary: (r: SubmittedVideoRow) => `Version: ${r.version_no ?? "—"} • Status: submitted`,
        secondary: [
          (r: SubmittedVideoRow) => `Created By: ${r.created_by_name || "—"}`,
          (r: SubmittedVideoRow) => `Created: ${fmt(r.created_dt)}`,
        ],
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions" as const },
    ];
  }, []);

  const actions = useMemo(() => {
    return [
      { key: "review", label: "Review", icon: Eye, type: "icon" as const, onClick: (r: SubmittedVideoRow) => onReview(r) },
      { key: "approve", label: "Approve", icon: Check, type: "icon" as const, onClick: (r: SubmittedVideoRow) => onApprove(r) },
      { key: "reject", label: "Reject", icon: X, type: "icon" as const, onClick: (r: SubmittedVideoRow) => onReject(r) },
      { key: "revert", label: "Revert", icon: RotateCcw, type: "icon" as const, onClick: (r: SubmittedVideoRow) => onRevert(r) },
      { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: SubmittedVideoRow) => onActivity(r) },
    ];
  }, [onReview, onApprove, onReject, onRevert, onActivity]);

  return (
    <ResponsiveDataTable<SubmittedVideoRow>
      rows={rows || []}
      columns={cols as any}
      actions={actions as any}
      rowKey={(r) => String(r.help_video_uuid)}
      emptyText="No submitted videos."
      showSerial
    />
  );
}