"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, RefreshCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import SearchInput from "@/compos/other/SearchInput";
import ResponsiveDataTable, { type RdtAction, type RdtColumn } from "@/compos/other/ResponsiveDataTable";

import type { PendingRequestRow } from "./moduleauth.types";

export const formMeta = {
  title: "Module Requests",
  subtitle: "Pending module requests submitted by users with no assigned modules.",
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

export default function ModuleRequestsGrid({
  rows,
  loading,
  selectedUid,
  onPick,
  onApprove,
  onReload,
  className,
}: {
  rows: PendingRequestRow[];
  loading?: boolean;
  selectedUid?: string;
  onPick?: (r: PendingRequestRow) => void;
  onApprove: (uid: string) => void;
  onReload?: () => void;
  className?: string;
}) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      const u = r.user;
      const hay = `${u.name || ""} ${u.email || ""} ${u.phone || ""} ${u.address || ""} ${u.tenant_id || ""} ${(r.requested || []).join(" ")}`.toLowerCase();
      return hay.includes(s);
    });
  }, [rows, q]);

  const columns: RdtColumn<PendingRequestRow>[] = useMemo(
    () => [
      {
        key: "user",
        header: "User",
        label: "User",
        kind: "twoLine",
        primary: (r) => r.user.name || "—",
        secondary: [(r) => r.user.email, (r) => r.user.uid],
        secondarySep: " • ",
      },
      {
        key: "contact",
        header: "Contact",
        label: "Contact",
        kind: "twoLine",
        primary: (r) => r.user.phone || "—",
        secondary: [(r) => r.user.address || "—"],
        secondarySep: " ",
      },
      {
        key: "org",
        header: "Org",
        label: "Org",
        kind: "twoLine",
        primary: (r) => r.user.org_name || r.user.tenant_id,
        secondary: [(r) => r.user.org_email || ""],
        secondarySep: " ",
      },
      {
        key: "req",
        header: "Requested Modules",
        label: "Requested",
        kind: "custom",
        render: (r) => chips(r.requested || []),
      },
      {
        key: "at",
        header: "Requested At",
        label: "Requested At",
        kind: "custom",
        thClassName: "w-[180px]",
        render: (r) => <div className="text-[12px]">{r.requested_at ? new Date(r.requested_at).toLocaleString() : "—"}</div>,
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions", thClassName: "w-[150px]" },
    ],
    []
  );

  const actions: RdtAction<PendingRequestRow>[] = useMemo(
    () => [
      {
        key: "approve",
        label: "Approve/Edit",
        icon: CheckCircle2,
        onClick: (row) => onApprove(row.user.uid),
      },
    ],
    [onApprove]
  );

  return (
    <div className="h-full w-full">
      <Card className="rounded-none border p-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-[420px]">
            <SearchInput value={q} onChange={setQ} placeholder="Search requests…" className="h-9 rounded-none" />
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
        rowKey={(r) => r.user.uid}
        showSerial
        onRowClick={(row) => onPick?.(row)}
        rowClassName={(r) => cn(selectedUid && r.user.uid === selectedUid ? "bg-[hsl(var(--accent))]/25" : "")}
        emptyText={loading ? "Loading…" : "No pending requests."}
      />
    </div>
  );
}

(ModuleRequestsGrid as any).formMeta = formMeta;