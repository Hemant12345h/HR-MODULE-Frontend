// peoplehr/organization/policies/hrpolicymasters/HRPolicyMastersGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Search,
  FileText,
  SquareArrowOutUpRight,
  Trash2,
  Copy,
  BadgeCheck,
  BadgeX,
  Building2,
  Info,
  BookOpenCheck,
  ShieldCheck,
  Tag,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const hrPolicyMastersGridMeta = {
  title: "HR Policy Masters",
  subtitle: "Create and manage policy documents, categories, versions, and applicability rules.",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    businessUnit: "Corporate",
    policyCode: "HR-LEAVE-001",
    policyName: "Leave Policy",
    category: "Leave & Attendance",
    version: "v2.1",
    effectiveFrom: "2025-01-01",
    owner: "HR Admin",
    approval: "Approved",
    defaultPolicy: "yes",
    visibility: "Internal",
    tags: "leave, attendance",
    notes: "Applicable to all employees. Contains CL/SL/EL rules.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    policyCode: "HR-CONDUCT-002",
    policyName: "Code of Conduct",
    category: "Compliance",
    version: "v1.0",
    effectiveFrom: "2025-04-01",
    owner: "Compliance",
    approval: "Approved",
    defaultPolicy: "no",
    visibility: "Internal",
    tags: "conduct, ethics",
    notes: "Behavioral and disciplinary guidelines.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    policyCode: "HR-REMOTE-003",
    policyName: "Remote Work Policy (Legacy)",
    category: "Workplace",
    version: "v0.9",
    effectiveFrom: "2024-01-01",
    owner: "HR Admin",
    approval: "Archived",
    defaultPolicy: "no",
    visibility: "Internal",
    tags: "remote, hybrid",
    notes: "Deprecated; replaced by workplace flexibility policy.",
  },
];

function badgeForStatus(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") {
    return {
      label: "Active",
      icon: BadgeCheck,
      className: "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5",
    };
  }
  if (s === "inactive") {
    return {
      label: "Inactive",
      icon: BadgeX,
      className: "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5",
    };
  }
  return {
    label: status || "Unknown",
    icon: Info,
    className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent",
  };
}

function PolicyCard({
  row,
  active,
  onRowAction,
}: {
  row: RowData;
  active: boolean;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const status = badgeForStatus(row.status as string | undefined);
  const StatusIcon = status.icon;

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const code = (row.policyCode as string) || "—";
  const name = (row.policyName as string) || "Unnamed Policy";
  const bu = (row.businessUnit as string) || "BU not set";
  const cat = (row.category as string) || "Uncategorized";
  const ver = (row.version as string) || "—";
  const eff = (row.effectiveFrom as string) || "—";
  const owner = (row.owner as string) || "—";
  const appr = (row.approval as string) || "—";
  const tags = (row.tags as string) || "";
  const notes = (row.notes as string) || "";
  const def = ((row.defaultPolicy as string) || "no").toLowerCase() === "yes";

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none rounded-none",
        active
          ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
          : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
      )}
      onClick={() => onRowAction("edit", row)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">{code}</span>

            {def && (
              <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Default
              </span>
            )}

            <span className="border px-2 py-[2px] text-xs rounded-none flex items-center gap-1">
              <BookOpenCheck className="w-4 h-4" />
              {ver}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
            <span className="text-muted-foreground">•</span>
            <span className="truncate flex items-center gap-1">
              <Tag className="w-4 h-4" />
              {cat}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open policy PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit policy" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone policy" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete policy" onClick={() => onRowAction("delete", row)}>
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </div>

          <span className={cn("px-2 py-[2px] border text-xs flex items-center gap-1 rounded-none", status.className)}>
            <StatusIcon className="w-4 h-4" />
            {status.label}
          </span>
        </div>
      </div>

      <div className="px-3 py-3 flex-1 flex flex-col justify-between text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>
              Owner: <span className="text-foreground font-medium">{owner}</span>
              <span className="text-muted-foreground"> • Approval: </span>
              <span className="text-foreground font-medium">{appr}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>
              Effective From: <span className="text-foreground font-medium">{eff}</span>
            </span>
          </div>

          {tags ? (
            <div className="flex items-start gap-2 text-muted-foreground">
              <Tag className="w-4 h-4 mt-[2px]" />
              <span className="line-clamp-2">{tags}</span>
            </div>
          ) : null}

          {notes ? (
            <div className="flex items-start gap-2 text-muted-foreground">
              <Info className="w-4 h-4 mt-[2px]" />
              <span className="line-clamp-2">{notes}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-3 pt-2 border-t text-xs text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">Policy: {name}</span>
          <span className="whitespace-nowrap">Version: {ver}</span>
        </div>
      </div>
    </div>
  );
}

export default function HRPolicyMastersGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;
      if (!q) return true;

      const hay = [r.policyCode, r.policyName, r.businessUnit, r.category, r.version, r.owner, r.tags, r.notes]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, category, version…"
              className="bg-transparent outline-none text-xs w-[300px] max-w-[65vw]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatus(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  status === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> policies.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <PolicyCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(HRPolicyMastersGrid as any).formMeta = hrPolicyMastersGridMeta;
