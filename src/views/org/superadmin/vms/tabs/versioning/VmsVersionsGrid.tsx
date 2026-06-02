// src/views/org/superadmin/vms/tabs/versioning/VmsVersionsGrid.tsx
"use client";

import React, { useMemo } from "react";
import { ArrowDownToLine, Eye, Star } from "lucide-react";
import ResponsiveDataTable, {
  type RdtAction,
  type RdtColumn,
} from "@/compos/other/ResponsiveDataTable";
import type { VmsVersionGridRow } from "./versioning.types";

function fmt(v?: string | null) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const day = String(d.getDate()).padStart(2, "0");
  const mon = d.toLocaleString("en-US", { month: "short" });
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
}

function tone(v: string) {
  const s = String(v || "").toLowerCase();
  if (s === "full") return "border-green-600 text-green-700 bg-green-500/5";
  if (s === "patch") return "border-blue-600 text-blue-700 bg-blue-500/5";
  return "border-orange-600 text-orange-700 bg-orange-500/5";
}

export default function VmsVersionsGrid({
  rows,
  selectedRow,
  onSelectRow,
  onView,
  onDownload,
  onSetLatest,
}: {
  rows: VmsVersionGridRow[];
  selectedRow: VmsVersionGridRow | null;
  onSelectRow: (row: VmsVersionGridRow) => void;
  onView: (row: VmsVersionGridRow) => void;
  onDownload: (row: VmsVersionGridRow) => void;
  onSetLatest: (row: VmsVersionGridRow) => void;
}) {
  const columns = useMemo<RdtColumn<VmsVersionGridRow>[]>(
    () => [
      {
        key: "version",
        header: "Version",
        label: "Version",
        kind: "twoLine",
        primary: (r) => r.version_code,
        secondary: [
          (r) => (r.release_title ? r.release_title : ""),
          (r) => `Module: ${r.module_code}`,
        ],
      },
      {
        key: "release_kind",
        header: "Kind",
        label: "Kind",
        kind: "statusPill",
        value: (r) => String(r.release_kind || "").toUpperCase(),
        tone: (v) => tone(String(v).toLowerCase()),
        thClassName: "w-[130px]",
      },
      {
        key: "published_at",
        header: "Published",
        label: "Published",
        kind: "custom",
        thClassName: "w-[130px]",
        sortOptions: [
          {
            label: "Published",
            value: (r) => r.published_at || "",
          },
        ],
        render: (r) => <span>{fmt(r.published_at)}</span>,
      },
      {
        key: "asset_count",
        header: "Assets",
        label: "Assets",
        kind: "custom",
        thClassName: "w-[80px]",
        tdClassName: "text-center",
        sortOptions: [
          {
            label: "Assets",
            value: (r) => Number(r.asset_count ?? 0),
          },
        ],
        render: (r) => <span>{String(r.asset_count ?? 0)}</span>,
      },
      {
        key: "flags",
        header: "Flags",
        label: "Flags",
        kind: "custom",
        thClassName: "w-[180px]",
        sortOptions: [
          {
            label: "Latest",
            value: (r) => (r.is_latest ? 1 : 0),
          },
          {
            label: "Mandatory",
            value: (r) => (r.is_mandatory ? 1 : 0),
          },
          {
            label: "Active",
            value: (r) => (r.is_active ? 1 : 0),
          },
        ],
        render: (r) => (
          <div className="flex items-center gap-2 flex-wrap">
            {r.is_latest ? (
              <span className="border px-2 py-[2px] text-[11px] border-green-600 text-green-700 bg-green-500/5">
                Latest
              </span>
            ) : null}
            {r.is_mandatory ? (
              <span className="border px-2 py-[2px] text-[11px] border-orange-600 text-orange-700 bg-orange-500/5">
                Mandatory
              </span>
            ) : null}
            {!r.is_active ? (
              <span className="border px-2 py-[2px] text-[11px] border-red-600 text-red-700 bg-red-500/5">
                Inactive
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[280px]",
      },
    ],
    [],
  );

  const actions = useMemo<RdtAction<VmsVersionGridRow>[]>(
    () => [
      {
        key: "view",
        label: "View",
        icon: Eye,
        onClick: onView,
      },
      {
        key: "download",
        label: "Download",
        icon: ArrowDownToLine,
        onClick: onDownload,
      },
      {
        key: "latest",
        label: "Set Latest",
        icon: Star,
        onClick: onSetLatest,
        show: (r) => !r.is_latest,
      },
    ],
    [onView, onDownload, onSetLatest],
  );

  return (
    <ResponsiveDataTable<VmsVersionGridRow>
      rows={rows}
      columns={columns}
      actions={actions}
      rowKey={(r) => r.release_uuid}
      onRowClick={(r) => onSelectRow(r)}
      rowClassName={(r) =>
        selectedRow?.release_uuid === r.release_uuid
          ? "bg-[hsl(var(--accent))]/15"
          : ""
      }
      emptyText="No versions found."
    />
  );
}