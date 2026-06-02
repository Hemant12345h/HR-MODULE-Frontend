// src\views\org\superadmin\helpcontent\parts\HelpDocsTable.tsx

"use client";

import React, { useMemo } from "react";
import ResponsiveDataTable from "@/compos/other/ResponsiveDataTable";
import { Eye, Pencil, RefreshCcw, NotebookText } from "lucide-react";
import type { HelpDocRow, HelpWorkflowStatus } from "../types";

function fmt(v: string) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = s.includes("T") ? new Date(s) : new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function HelpDocsTable({
  rows,
  mode,
  onOpen,
  onRenew,
  onActivity,
}: {
  rows: HelpDocRow[];
  mode: HelpWorkflowStatus;
  onOpen: (row: HelpDocRow, mode: "edit" | "view") => void;
  onRenew: (row: HelpDocRow) => void;
  onActivity: (row: HelpDocRow) => void;
}) {
  const cols = useMemo(() => {
    return [
      {
        key: "title",
        header: "Document",
        label: "Document",
        kind: "twoLine" as const,
        primary: (r: HelpDocRow) => r.title,
        secondary: [
          (r: HelpDocRow) => `Subtitle: ${r.subtitle || "—"}`,
          (r: HelpDocRow) => `Topic: ${r.menu_code}`,
        ],
      },
      {
        key: "meta",
        header: "Meta",
        label: "Meta",
        kind: "twoLine" as const,
        primary: (r: HelpDocRow) => `Version: ${r.version_no ?? "—"} • Status: ${r.status}`,
        secondary: [
          (r: HelpDocRow) => `Created By: ${r.created_by_name || "—"}`,
          (r: HelpDocRow) => `Updated: ${fmt(r.updated_dt)}`,
        ],
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions" as const },
    ];
  }, []);

  const actions = useMemo(() => {
    if (mode === "approved") {
      return [
        { key: "view", label: "View", icon: Eye, type: "icon" as const, onClick: (r: HelpDocRow) => onOpen(r, "view") },
        { key: "renew", label: "Renew", icon: RefreshCcw, type: "icon" as const, onClick: (r: HelpDocRow) => onRenew(r) },
        { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: HelpDocRow) => onActivity(r) },
      ];
    }

    if (mode === "submitted") {
      return [
        { key: "view", label: "View", icon: Eye, type: "icon" as const, onClick: (r: HelpDocRow) => onOpen(r, "view") },
        { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: HelpDocRow) => onActivity(r) },
      ];
    }

    return [
      { key: "edit", label: "Edit", icon: Pencil, type: "icon" as const, onClick: (r: HelpDocRow) => onOpen(r, "edit") },
      { key: "activity", label: "Activity", icon: NotebookText, type: "icon" as const, onClick: (r: HelpDocRow) => onActivity(r) },
    ];
  }, [mode, onOpen, onRenew, onActivity]);

  return (
    <ResponsiveDataTable<HelpDocRow>
      rows={rows || []}
      columns={cols as any}
      actions={actions as any}
      rowKey={(r) => String(r.help_doc_uuid)}
      emptyText="No documents."
      showSerial
    />
  );
}