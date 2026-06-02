// src\views\org\superadmin\helpcontent\parts\HelpVideosTable.tsx

"use client";

import React, { useMemo } from "react";
import ResponsiveDataTable from "@/compos/other/ResponsiveDataTable";
import { Eye, Pencil, RefreshCcw, NotebookText } from "lucide-react";
import type { HelpVideoRow, HelpWorkflowStatus } from "../types";

function fmt(v: string) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = s.includes("T") ? new Date(s) : new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function HelpVideosTable({
  rows,
  mode,
  onOpen,
  onRenew,
  onActivity,
}: {
  rows: HelpVideoRow[];
  mode: HelpWorkflowStatus;
  onOpen: (row: HelpVideoRow, mode: "edit" | "view") => void;
  onRenew: (row: HelpVideoRow) => void;
  onActivity: (row: HelpVideoRow) => void;
}) {
  const cols = useMemo(() => {
    return [
      {
        key: "title",
        header: "Video",
        label: "Video",
        kind: "twoLine" as const,
        primary: (r: HelpVideoRow) => r.title,
        secondary: [
          (r: HelpVideoRow) => `${r.video_source_type} • Sort: ${r.sort_order ?? 0}`,
          (r: HelpVideoRow) => `Topic: ${r.menu_code}`,
        ],
      },
      {
        key: "meta",
        header: "Meta",
        label: "Meta",
        kind: "twoLine" as const,
        primary: (r: HelpVideoRow) => `Version: ${r.version_no ?? "—"} • Status: ${r.status}`,
        secondary: [
          (r: HelpVideoRow) => `Created By: ${r.created_by_name || "—"}`,
          (r: HelpVideoRow) => `Updated: ${fmt(r.updated_dt)}`,
        ],
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions" as const },
    ];
  }, []);

  const actions = useMemo(() => {
    if (mode === "approved") {
      return [
        { key: "view", label: "View", icon: Eye, type: "icon" as const, onClick: (r: HelpVideoRow) => onOpen(r, "view") },
        { key: "renew", label: "Renew", icon: RefreshCcw, type: "icon" as const, onClick: (r: HelpVideoRow) => onRenew(r) },
        { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: HelpVideoRow) => onActivity(r) },
      ];
    }

    if (mode === "submitted") {
      return [
        { key: "view", label: "View", icon: Eye, type: "icon" as const, onClick: (r: HelpVideoRow) => onOpen(r, "view") },
        { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: HelpVideoRow) => onActivity(r) },
      ];
    }

    return [
      { key: "edit", label: "Edit", icon: Pencil, type: "icon" as const, onClick: (r: HelpVideoRow) => onOpen(r, "edit") },
      { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: HelpVideoRow) => onActivity(r) },
    ];
  }, [mode, onOpen, onRenew, onActivity]);

  return (
    <ResponsiveDataTable<HelpVideoRow>
      rows={rows || []}
      columns={cols as any}
      actions={actions as any}
      rowKey={(r) => String(r.help_video_uuid)}
      emptyText="No videos."
      showSerial
    />
  );
}