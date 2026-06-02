// src/views/org/superadmin/roleauth/TenantsGrid.tsx
"use client";

import React, { useMemo } from "react";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";
import ResponsiveDataTable, { type RdtAction, type RdtColumn } from "@/compos/other/ResponsiveDataTable";
import type { TenantRow } from "./roleauth.api";

export const formMeta = {
  title: "Tenant SuperAdmin Authorisation",
  subtitle: "Pick a tenant → Assign SuperAdmin permissions",
};

function toneStatus(v: string) {
  const ok = String(v || "").toLowerCase() === "exists";
  if (ok) return "border-emerald-600/40 text-emerald-700 bg-emerald-500/10";
  return "border-rose-600/40 text-rose-700 bg-rose-500/10";
}

export default function TenantsGrid({
  rows,
  loading,
  selectedTenantID,
  onAssign,
  onPick,
  className,
}: {
  rows: TenantRow[];
  loading?: boolean;
  selectedTenantID?: string;
  onAssign: (row: TenantRow) => void;
  onPick?: (row: TenantRow) => void;
  className?: string;
}) {
  const columns: RdtColumn<TenantRow>[] = useMemo(
    () => [
      {
        key: "tenant",
        header: "Tenant",
        label: "Tenant",
        kind: "twoLine",
        primary: (r) => r.tenant_id,
        secondary: [(r) => r.org_name || ""],
        secondarySep: " ",
      },
      {
        key: "user",
        header: "User",
        label: "User",
        kind: "twoLine",
        primary: (r) => r.display_name,
        secondary: [(r) => r.email],
        secondarySep: " ",
      },
      {
        key: "modules",
        header: "Modules",
        label: "Modules",
        kind: "custom",
        thClassName: "w-[110px]",
        render: (r) => <div className="text-[12px] font-semibold">{Number(r.modules_count || 0)}</div>,
      },
      {
        key: "sa",
        header: "SuperAdmin",
        label: "SuperAdmin",
        kind: "statusPill",
        value: (r) => (r.superadmin_exists ? "exists" : "missing"),
        tone: (v: string) => toneStatus(v), // ✅ don’t rely on row param
        thClassName: "w-[150px]",
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions", thClassName: "w-[180px]" },
    ],
    []
  );

  const actions: RdtAction<TenantRow>[] = useMemo(
    () => [
      {
        key: "assign",
        label: "Assign",
        icon: ShieldCheck,
        onClick: (row) => onAssign(row),
      },
    ],
    [onAssign]
  );

  return (
    <div className={cn("w-full h-full", className)}>
      <ResponsiveDataTable
        rows={rows}
        columns={columns}
        actions={actions}
        rowKey={(r) => `${r.tenant_id}-${r.user_id}`}
        showSerial
        onRowClick={(row) => onPick?.(row)}
        rowClassName={(r) =>
          cn(selectedTenantID && r.tenant_id === selectedTenantID ? "bg-[hsl(var(--accent))]/25" : "")
        }
        emptyText="No tenants found."
      />
    </div>
  );
}

(TenantsGrid as any).formMeta = formMeta;