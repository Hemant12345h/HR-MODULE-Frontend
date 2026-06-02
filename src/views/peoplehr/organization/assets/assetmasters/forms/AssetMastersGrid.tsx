// peoplehr/organization/assets/assetmasters/AssetMastersGrid.tsx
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
  Boxes,
  Hash,
  Tag,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const assetMastersGridMeta = {
  title: "Asset Masters",
  subtitle: "Maintain asset catalog (codes, categories, ownership, valuation, and lifecycle).",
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
    assetCode: "AST-LAP-001",
    assetName: "Laptop – Dell Latitude",
    category: "IT Equipment",
    type: "Movable",
    defaultAsset: "no",
    uom: "Nos",
    location: "Hyderabad",
    custodian: "IT Admin",
    valuation: 85000,
    depreciation: "SLM 3y",
    notes: "Standard issue laptop model for staff.",
  },
  {
    id: 2,
    status: "active",
    businessUnit: "Operations",
    assetCode: "AST-PLC-014",
    assetName: "PLC Controller (Siemens S7)",
    category: "Plant & Machinery",
    type: "Fixed",
    defaultAsset: "no",
    uom: "Nos",
    location: "Plant-1",
    custodian: "Maintenance",
    valuation: 420000,
    depreciation: "WDV 10%",
    notes: "Critical control unit; procurement via approved vendor list.",
  },
  {
    id: 3,
    status: "inactive",
    businessUnit: "All Units",
    assetCode: "AST-OLD-009",
    assetName: "Old Desktop (Archived)",
    category: "IT Equipment",
    type: "Movable",
    defaultAsset: "no",
    uom: "Nos",
    location: "Stores",
    custodian: "Stores",
    valuation: 0,
    depreciation: "—",
    notes: "Archived for audit trail only.",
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

function AssetCard({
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

  const code = (row.assetCode as string) || "—";
  const name = (row.assetName as string) || "Unnamed Asset";
  const bu = (row.businessUnit as string) || "BU not set";

  const cat = (row.category as string) || "—";
  const type = (row.type as string) || "—";
  const uom = (row.uom as string) || "—";
  const loc = (row.location as string) || "—";
  const cust = (row.custodian as string) || "—";
  const dep = (row.depreciation as string) || "—";
  const val = row.valuation as number | undefined;
  const notes = (row.notes as string) || "";
  const def = ((row.defaultAsset as string) || "no").toLowerCase() === "yes";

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
              <Boxes className="w-4 h-4" />
              {type}
            </span>
          </div>

          <div className="text-sm font-semibold truncate">{name}</div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="truncate">{bu}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-xs" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open asset PDF" onClick={() => onRowAction("view", row)}>
              <FileText className="w-4 h-4" />
            </IconButton>

            <IconButton title="Edit asset" onClick={() => onRowAction("edit", row)}>
              <SquareArrowOutUpRight className="w-4 h-4" />
            </IconButton>

            <IconButton title="Clone asset" onClick={() => onRowAction("clone", row)}>
              <Copy className="w-4 h-4" />
            </IconButton>

            <IconButton danger title="Delete asset" onClick={() => onRowAction("delete", row)}>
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
            <Tag className="w-4 h-4" />
            <span>
              Category: <span className="text-foreground font-medium">{cat}</span>
              <span className="text-muted-foreground"> • UOM: </span>
              <span className="text-foreground font-medium">{uom}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>
              Location: <span className="text-foreground font-medium">{loc}</span>
              <span className="text-muted-foreground"> • Custodian: </span>
              <span className="text-foreground font-medium">{cust}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Hash className="w-4 h-4" />
            <span>
              Valuation:{" "}
              <span className="text-foreground font-medium">
                {typeof val === "number" ? val.toLocaleString() : "—"}
              </span>
              <span className="text-muted-foreground"> • Dep: </span>
              <span className="text-foreground font-medium">{dep}</span>
            </span>
          </div>

          {notes ? (
            <div className="flex items-start gap-2 text-muted-foreground">
              <Info className="w-4 h-4 mt-[2px]" />
              <span className="line-clamp-2">{notes}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-3 pt-2 border-t text-xs text-muted-foreground flex items-center justify-between gap-2">
          <span className="truncate">Asset: {name}</span>
          <span className="whitespace-nowrap">{type}</span>
        </div>
      </div>
    </div>
  );
}

export default function AssetMastersGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length > 0 ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [type, setType] = useState<"ALL" | "MOVABLE" | "FIXED">("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      const s = ((r.status as string) || "").toLowerCase();
      if (status === "ACTIVE" && s !== "active") return false;
      if (status === "INACTIVE" && s !== "inactive") return false;

      const t = ((r.type as string) || "").toLowerCase();
      if (type === "MOVABLE" && t !== "movable") return false;
      if (type === "FIXED" && t !== "fixed") return false;

      if (!q) return true;

      const hay = [
        r.assetCode,
        r.assetName,
        r.businessUnit,
        r.category,
        r.type,
        r.location,
        r.custodian,
        r.depreciation,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [data, search, status, type]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, category, location…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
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

          <div className="flex items-center gap-1">
            {(["ALL", "MOVABLE", "FIXED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setType(k)}
                className={cn(
                  "border px-3 py-1 text-xs bg-[hsl(var(--background))] rounded-none",
                  type === k ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]" : "text-muted-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> assets.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((r: RowData) => {
            const active = selectedRow && selectedRow.id === r.id;
            return <AssetCard key={r.id as React.Key} row={r} active={!!active} onRowAction={onRowAction} />;
          })}
        </div>
      </div>
    </div>
  );
}

(AssetMastersGrid as any).formMeta = assetMastersGridMeta;
