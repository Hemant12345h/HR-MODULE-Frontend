"use client";

import React, { useMemo, useState } from "react";
import { Settings2, RefreshCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import SearchInput from "@/compos/other/SearchInput";
import ResponsiveDataTable, { type RdtAction, type RdtColumn } from "@/compos/other/ResponsiveDataTable";

import type { ApprovedAdminRow } from "./moduleauth.types";

export const formMeta = {
  title: "Approved Admins",
  subtitle: "Per-tenant Admin (lowest user_id) + currently active modules.",
};

function chips(keys: string[]) {
  const xs = Array.isArray(keys) ? keys : [];
  if (!xs.length) return <span className="text-[11px] text-muted-foreground">—</span>;

  return (
    <div className="flex flex-wrap gap-1">
      {xs.slice(0, 8).map((k) => (
        <span key={k} className="px-2 py-0.5 text-[11px] border rounded-none bg-[hsl(var(--card))]">
          {k}
        </span>
      ))}
      {xs.length > 8 ? <span className="text-[11px] text-muted-foreground">+{xs.length - 8}</span> : null}
    </div>
  );
}

export default function ApprovedAdminsGrid({
  rows,
  loading,
  onManage,
  onReload,
  className,
}: {
  rows: ApprovedAdminRow[];
  loading?: boolean;
  onManage: (adminUid: string) => void;
  onReload?: () => void;
  className?: string;
}) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      const hay = `${r.tenant_id || ""} ${r.org_name || ""} ${r.org_email || ""} ${r.admin_email || ""} ${(r.active_modules || []).join(" ")}`.toLowerCase();
      return hay.includes(s);
    });
  }, [rows, q]);

  const columns: RdtColumn<ApprovedAdminRow>[] = useMemo(
    () => [
      {
        key: "tenant",
        header: "Tenant",
        label: "Tenant",
        kind: "twoLine",
        primary: (r) => r.org_name || r.tenant_id,
        secondary: [(r) => r.tenant_id, (r) => r.org_email || ""],
        secondarySep: " • ",
      },
      {
        key: "admin",
        header: "Admin",
        label: "Admin",
        kind: "twoLine",
        primary: (r) => r.admin_email,
        secondary: [(r) => `user_id: ${r.admin_user_id}`, (r) => r.admin_uid],
        secondarySep: " • ",
      },
      {
        key: "mods",
        header: "Active Modules",
        label: "Active Modules",
        kind: "custom",
        render: (r) => chips(r.active_modules || []),
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions", thClassName: "w-[170px]" },
    ],
    []
  );

  const actions: RdtAction<ApprovedAdminRow>[] = useMemo(
    () => [
      {
        key: "manage",
        label: "Manage",
        icon: Settings2,
        onClick: (row) => onManage(row.admin_uid),
      },
    ],
    [onManage]
  );

  return (
    <div className="h-full w-full">
      <Card className="rounded-none border p-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-[420px]">
            <SearchInput value={q} onChange={setQ} placeholder="Search tenants/admins…" className="h-9 rounded-none" />
          </div>

          <div className="flex items-center gap-2">
            <div className="text-[11px] text-muted-foreground">
              Showing <span className="font-semibold">{filtered.length}</span> of {rows.length}
            </div>
            {onReload ? (
              <Button variant="outline" className="rounded-none h-8" onClick={onReload} disabled={!!loading}>
                <RefreshCcw className="h-4 w-4 mr-2" />
                Reload
              </Button>
            ) : null}
          </div>
        </div>
      </Card>

      <ResponsiveDataTable
        rows={filtered}
        columns={columns}
        actions={actions}
        rowKey={(r) => r.tenant_id}
        showSerial
        emptyText={loading ? "Loading…" : "No tenants found."}
      />
    </div>
  );
}

(ApprovedAdminsGrid as any).formMeta = formMeta;