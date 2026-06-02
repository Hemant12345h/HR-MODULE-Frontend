"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import { FileText, SquareArrowOutUpRight, Trash2, Globe2, User2 } from "lucide-react";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { joinFileUrl } from "@/lib/files";
import IconButton from "@/compos/other/IconButton";
import { http, unwrap, apiErrMsg } from "@/api/http";

import type { BusinessUnitView } from "../org.types";

export const formMeta = {
  title: "All Business Units",
  subtitle: "Card view with quick actions (edit / pdf / delete).",
};

const API_PREFIX = "/org";

async function apiListBusinessUnits(): Promise<BusinessUnitView[]> {
  try {
    const res = await http.get(`${API_PREFIX}/business-units`);
    return unwrap<BusinessUnitView[]>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function apiDeleteBusinessUnit(bu_uuid: string): Promise<void> {
  try {
    const res = await http.delete(`${API_PREFIX}/business-units/${encodeURIComponent(bu_uuid)}`);
    unwrap(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

type Props = {
  onRowAction: (action: "view" | "edit" | "delete", row: RowData) => void;
  selectedRow: RowData | null;
};

function getStatusBadge(status?: string | null) {
  const s = (status || "").toLowerCase();
  if (s === "active") return { label: "Active", className: "border-green-600 text-green-600 bg-green-500/5" };
  if (s === "on-hold") return { label: "On Hold", className: "border-amber-600 text-amber-700 bg-amber-500/5" };
  if (s === "inactive") return { label: "Inactive", className: "border-red-600 text-red-600 bg-red-500/5" };
  return { label: s || "Unknown", className: "border-[hsl(var(--border))] text-muted-foreground bg-transparent" };
}

function getInitials(name?: string | null) {
  if (!name) return "?";
  const p = name.trim().split(" ");
  if (p.length === 1) return p[0].charAt(0).toUpperCase();
  return ((p[0].charAt(0) || "").toUpperCase() + (p[1].charAt(0) || "").toUpperCase());
}

function safeJoinDocUrl(v?: string | null) {
  const s = (v || "").trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return joinFileUrl(s);
}

function ModulesBadges({
  hr,
  payroll,
  attendance,
}: {
  hr?: boolean | null;
  payroll?: boolean | null;
  attendance?: boolean | null;
}) {
  const items = [
    { key: "hr", label: "HR", enabled: !!hr },
    { key: "payroll", label: "Payroll", enabled: !!payroll },
    { key: "attendance", label: "Attendance", enabled: !!attendance },
  ];

  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {items.map((it) => (
        <span
          key={it.key}
          className={cn(
            "px-1.5 py-[2px] text-[10px] border",
            it.enabled
              ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]"
              : "border-[hsl(var(--border))] text-muted-foreground opacity-60",
          )}
        >
          {it.label}
        </span>
      ))}
    </div>
  );
}

function UnitCard({
  unit,
  active,
  onRowAction,
  onDeleted,
}: {
  unit: BusinessUnitView;
  active: boolean;
  onRowAction: Props["onRowAction"];
  onDeleted: () => void;
}) {
  const statusInfo = getStatusBadge(unit.status);
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const logoSrc = useMemo(() => safeJoinDocUrl(unit.logo_doc_url), [unit.logo_doc_url]);

  const del = () => {
    showConfirmToast({
      title: "Delete Business Unit?",
      message: `Delete ${unit.unit_name} (${unit.unit_code})? This cannot be undone.`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        await apiDeleteBusinessUnit(unit.bu_uuid);
        toast.success("Business Unit deleted.");
        onDeleted();
      },
    });
  };

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none",
        active ? "border-[hsl(var(--primary))]" : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]",
      )}
      onClick={() => onRowAction("edit", unit as any)}
    >
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 border flex items-center justify-center text-[11px] font-semibold bg-[hsl(var(--muted))] overflow-hidden">
            {logoSrc ? (
              <img src={logoSrc} alt={unit.unit_name} className="w-full h-full object-cover" />
            ) : (
              getInitials(unit.unit_short_name || unit.unit_name)
            )}
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-semibold truncate max-w-[160px]">{unit.unit_name}</span>
            <span className="text-[10px] text-muted-foreground">
              {unit.unit_code} • {unit.unit_short_name || "-"}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 text-[10px]" onClick={stop}>
          <div className="flex gap-1">
            <IconButton title="Open unit PDF" onClick={() => onRowAction("view", unit as any)}>
              <FileText className="w-3 h-3" />
            </IconButton>

            <IconButton title="Open unit form" onClick={() => onRowAction("edit", unit as any)}>
              <SquareArrowOutUpRight className="w-3 h-3" />
            </IconButton>

            <IconButton title="Delete unit" danger onClick={del}>
              <Trash2 className="w-3 h-3" />
            </IconButton>
          </div>

          <span className={cn("mt-1 px-1.5 py-[2px] text-[10px] border", statusInfo.className)}>
            {statusInfo.label}
          </span>
        </div>
      </div>

      <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Globe2 className="w-3 h-3" />
            <span>
              {unit.region || "-"} {unit.country ? `• ${unit.country}` : ""}
            </span>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground">
            <User2 className="w-3 h-3" />
            <span>{unit.unit_head || "Unit head not set"}</span>
          </div>

          {unit.business_line ? (
            <div className="text-muted-foreground">
              Line of Business: <span className="font-medium">{unit.business_line}</span>
            </div>
          ) : null}

          <ModulesBadges hr={unit.hr_enabled} payroll={unit.payroll_enabled} attendance={unit.attendance_enabled} />
        </div>

        <div className="mt-2 pt-2 border-t flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
          <span className="truncate">{unit.official_email || "Email not set"}</span>
          <span className="whitespace-nowrap">{unit.currency ? `Currency: ${unit.currency}` : ""}</span>
        </div>
      </div>
    </div>
  );
}

export default function BusinessUnitsGrid({ onRowAction, selectedRow }: Props) {
  const [units, setUnits] = useState<BusinessUnitView[]>([]);

  const load = async () => {
    try {
      const list = await apiListBusinessUnits();
      setUnits(list);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load business units");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2">
        <p className="text-[11px] text-muted-foreground">
          Showing <span className="font-medium">{units.length}</span> business units in card view.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {units.map((u) => {
            const active = selectedRow && (selectedRow as any).bu_uuid === u.bu_uuid;
            return (
              <UnitCard key={u.bu_uuid} unit={u} active={!!active} onRowAction={onRowAction} onDeleted={load} />
            );
          })}
        </div>
      </div>
    </div>
  );
}

(BusinessUnitsGrid as any).formMeta = formMeta;
