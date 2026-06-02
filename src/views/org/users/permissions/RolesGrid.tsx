// erp-frontend/src/views/org/users/permissions/roles/RolesGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { FileText, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

import { cn } from "@/lib/utils";
import SearchInput from "@/compos/other/SearchInput";
import ResponsiveDataTable, { type RdtColumn, type RdtAction } from "@/compos/other/ResponsiveDataTable";
import { showConfirmToast } from "@/compos/other/ConfirmToast";

import type { RoleView } from "./RoleFormDrawer";

export const formMeta = {
  title: "Roles",
  subtitle: "Create roles, manage status, view assigned users, and authorise permissions.",
};

function tone(st: string) {
  const s = String(st || "").toLowerCase();
  if (s === "active") return "border-emerald-600/40 text-emerald-700 bg-emerald-500/10";
  if (s === "inactive") return "border-rose-600/40 text-rose-700 bg-rose-500/10";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

export default function RolesGrid({
  rows,
  selectedUid,
  onRowAction,
  onDelete,
  onPick,
  className,
}: {
  rows: RoleView[];
  selectedUid?: string;
  onRowAction: (action: "pdf" | "edit" | "auth", row: RoleView) => void; // ✅ row.uid = role_uuid
  onDelete: (row: RoleView, remarks: string) => Promise<void> | void;
  onPick?: (row: RoleView) => void;
  className?: string;
}) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      // ✅ summary doesn’t have status always, so keep it simple
      const hay = `${r.role_name || ""} ${r.uid || ""}`.toLowerCase();
      return hay.includes(s);
    });
  }, [rows, q]);

  const columns: RdtColumn<RoleView>[] = useMemo(
    () => [
      {
        key: "role",
        header: "Role",
        label: "Role",
        kind: "twoLine",
        primary: (r) => r.role_name,
        secondary: [(r) => r.uid], // ✅ shows uuid
        secondarySep: " ",
      },
      {
        key: "users",
        header: "Users",
        label: "Users",
        kind: "custom",
        thClassName: "w-[110px]",
        render: (r) => <div className="text-[12px] font-semibold">{Number(r.total_users || 0)}</div>,
      },
      {
        key: "status",
        header: "Status",
        label: "Status",
        kind: "statusPill",
        value: (r) => (r.status ? r.status : "active"), // ✅ fallback if summary doesn’t include
        tone,
        thClassName: "w-[140px]",
      },
      { key: "actions", header: "Actions", label: "Actions", kind: "actions", thClassName: "w-[220px]" },
    ],
    []
  );

  const actions: RdtAction<RoleView>[] = useMemo(
    () => [
      // ✅ uuid passed automatically in row.uid
      { key: "pdf", label: "PDF", icon: FileText, onClick: (row) => onRowAction("pdf", row) },
      { key: "edit", label: "Edit", icon: Pencil, onClick: (row) => onRowAction("edit", row) },
      {
        key: "delete",
        label: "Delete",
        icon: Trash2,
        onClick: (row) => {
          showConfirmToast({
            title: "Delete Role",
            message: `Delete role: ${row.role_name}?`,
            yesLabel: "Delete",
            noLabel: "Cancel",
            remarks: {
              enabled: true,
              required: true,
              minLength: 2,
              label: "Remarks",
              placeholder: "Why are you deleting this role?",
            },
            onYes: async (remarksText) => {
              const remarks = String(remarksText || "").trim();
              if (!remarks) {
                toast.error("Remarks is required.");
                return;
              }
              await onDelete(row, remarks);
            },
          });
        },
      },
      { key: "auth", label: "Authorise", icon: ShieldCheck, onClick: (row) => onRowAction("auth", row) },
    ],
    [onDelete, onRowAction]
  );

  return (
    <div className={cn("p-3 md:p-5 space-y-3", className)}>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="w-full md:w-[360px]">
          <SearchInput value={q} onChange={setQ} placeholder="Search roles…" className="h-9 rounded-none" />
        </div>
        <div className="text-[11px] text-muted-foreground">
          Showing <span className="font-semibold">{filtered.length}</span> of {rows.length}
        </div>
      </div>

      <ResponsiveDataTable
        rows={filtered}
        columns={columns}
        actions={actions}
        rowKey={(r) => r.uid} // ✅ uuid key
        showSerial
        onRowClick={(row) => onPick?.(row)}
        rowClassName={(r) => cn(r.uid && selectedUid && r.uid === selectedUid ? "bg-[hsl(var(--accent))]/25" : "")}
        emptyText="No roles found."
      />
    </div>
  );
}

(RolesGrid as any).formMeta = formMeta;
