// src/views/org/superadmin/vms/tabs/keys/VmsKeysGrid.tsx
"use client";

import React, { useMemo } from "react";
import { Eye, Ban, RefreshCcw, Plus, History } from "lucide-react";
import ResponsiveDataTable, {
  type RdtAction,
  type RdtColumn,
} from "@/compos/other/ResponsiveDataTable";
import type { VmsKeyGridRow } from "./keys.types";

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

function badgeCls(bucket?: string | null) {
  const b = String(bucket || "").toLowerCase();

  if (b === "expired") return "border-red-600 text-red-700 bg-red-500/5";
  if (b === "expiring")
    return "border-orange-600 text-orange-700 bg-orange-500/5";
  if (b === "valid") return "border-green-600 text-green-700 bg-green-500/5";

  return "border-blue-600 text-blue-700 bg-blue-500/5";
}

export default function VmsKeysGrid({
  rows,
  selectedRow,
  onSelectRow,
  onCreate,
  onRenew,
  onTerminate,
  onView,
  onLogs,
}: {
  rows: VmsKeyGridRow[];
  selectedRow: VmsKeyGridRow | null;
  onSelectRow: (row: VmsKeyGridRow) => void;
  onCreate: (row: VmsKeyGridRow) => void;
  onRenew: (row: VmsKeyGridRow) => void;
  onTerminate: (row: VmsKeyGridRow) => void;
  onView: (row: VmsKeyGridRow) => void;
  onLogs: (row: VmsKeyGridRow) => void;
}) {
  const columns = useMemo<RdtColumn<VmsKeyGridRow>[]>(
    () => [
      {
        key: "vessel",
        header: "Vessel",
        label: "Vessel",
        kind: "twoLine",
        primary: (r) => r.vessel_name,
        secondary: [
          (r) => (r.vessel_code ? `Code: ${r.vessel_code}` : ""),
          (r) => (r.imo ? `IMO: ${r.imo}` : ""),
        ],
      },
      {
        key: "customer_name",
        header: "Customer",
        label: "Customer",
        kind: "custom",
        render: (r) => r.customer_name || "—",
        sortOptions: [
          { label: "Customer", value: (r) => r.customer_name || "" },
        ],
        thClassName: "w-[180px]",
      },
      {
        key: "key_status",
        header: "Key Status",
        label: "Key Status",
        kind: "statusPill",
        value: (r) =>
          r.has_key ? String(r.computed_status || "").toUpperCase() : "NA",
        tone: (v) => {
          const s = String(v || "").toLowerCase();

          if (s === "active")
            return "border-green-600 text-green-700 bg-green-500/5";
          if (s === "expiring")
            return "border-orange-600 text-orange-700 bg-orange-500/5";
          if (s === "expired")
            return "border-red-600 text-red-700 bg-red-500/5";
          if (s === "blocked" || s === "revoked")
            return "border-red-600 text-red-700 bg-red-500/5";

          return "border-blue-600 text-blue-700 bg-blue-500/5";
        },
        thClassName: "w-[150px]",
      },
      {
        key: "expires_at",
        header: "Expiry",
        label: "Expiry",
        kind: "custom",
        thClassName: "w-[170px]",
        render: (r) => (
          <span
            className={`border px-2 py-[2px] rounded-none text-[11px] ${badgeCls(
              r.expiry_bucket,
            )}`}
          >
            {r.expires_at ? fmt(r.expires_at) : "NA"}
          </span>
        ),
        sortOptions: [{ label: "Expiry", value: (r) => r.expires_at || "" }],
      },
      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[320px]",
      },
    ],
    [],
  );

  const actions = useMemo<RdtAction<VmsKeyGridRow>[]>(
    () => [
      {
        key: "create",
        label: "Create",
        icon: Plus,
        onClick: (r) => onCreate(r),
      },
      {
        key: "renew",
        label: "Renew",
        icon: RefreshCcw,
        onClick: (r: VmsKeyGridRow) => onRenew(r),
        disabled: (r: VmsKeyGridRow) => !r.has_key,
      },
      {
        key: "terminate",
        label: "Terminate",
        icon: Ban,
        onClick: (r: VmsKeyGridRow) => onTerminate(r),
        disabled: (r: VmsKeyGridRow) => !r.has_key,
      },
      {
        key: "view",
        label: "View",
        icon: Eye,
        onClick: (r: VmsKeyGridRow) => onView(r),
        disabled: (r: VmsKeyGridRow) => !r.has_key,
      },
      {
        key: "logs",
        label: "Activity",
        icon: History,
        onClick: (r) => onLogs(r),
      },
    ],
    [onCreate, onRenew, onTerminate, onView, onLogs],
  );

  return (
    <ResponsiveDataTable<VmsKeyGridRow>
      rows={rows}
      columns={columns}
      actions={actions}
      rowKey={(r) => r.vessel_uuid}
      onRowClick={(r) => onSelectRow(r)}
      rowClassName={(r) =>
        selectedRow?.vessel_uuid === r.vessel_uuid
          ? "bg-[hsl(var(--accent))]/15"
          : ""
      }
      emptyText="No vessels found."
    />
  );
}
