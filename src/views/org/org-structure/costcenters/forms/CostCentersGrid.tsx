// erp-frontend\src\views\org\org-structure\costcenters\forms\CostCentersGrid.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import SearchInput from "@/compos/other/SearchInput";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { FileText, SquareArrowOutUpRight, Trash2, Link2, Wallet, Info } from "lucide-react";

import type { CostCenter } from "../costcenters";
import { http, unwrap } from "@/api/http";

export const formMeta = {
  title: "All Cost Centers",
  subtitle: "Cost Center master list. Open, edit, assign, or print.",
};

type Props = {
  onRowAction: (action: string, row: CostCenter) => void;
  selectedRow: CostCenter | null;
};

type CostCenterWire = {
  cc_uuid: string;
  cost_center_code: string;
  cost_center_name: string;

  linked_department_uuid: string;
  currency_uuid: string;
  cost_center_type_uuid: string;
  cost_group_uuid: string;

  linked_department_label?: string | null;
  linked_department_code?: string | null;

  currency_label?: string | null;
  currency_code?: string | null;

  cost_center_type_label?: string | null;
  cost_center_type_code?: string | null;

  cost_group_label?: string | null;
  cost_group_code?: string | null;

  annual_budget?: number | null;
  valid_from?: string | null;
  valid_to?: string | null;

  status: "active" | "on-hold" | "inactive";
  remarks?: string | null;
};

function toUI(x: CostCenterWire): CostCenter {
  return {
    ccUuid: x.cc_uuid,
    costCenterCode: x.cost_center_code,
    costCenterName: x.cost_center_name,

    // show labels (fallback to codes)
    costCenterType: x.cost_center_type_label || x.cost_center_type_code || "",
    costGroup: x.cost_group_label || x.cost_group_code || "",

    linkedDepartment: x.linked_department_label || x.linked_department_code || "",
    currency: x.currency_code || x.currency_label || "",

    annualBudget: x.annual_budget ?? null,
    validFrom: x.valid_from ?? null,
    validTo: x.valid_to ?? null,
    status: (x.status as any) || "active",
    remarks: x.remarks ?? null,
  };
}

async function getCostCenters(): Promise<CostCenterWire[]> {
  const res = await http.get("/org/cost-centers");
  return unwrap<CostCenterWire[]>(res as any);
}

async function deleteCostCenter(ccUuid: string): Promise<void> {
  const res = await http.delete(`/org/cost-centers/${encodeURIComponent(ccUuid)}`);
  unwrap<any>(res as any);
}

function badge(status?: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "border-green-600 text-green-600 bg-green-500/5";
  if (s === "on-hold") return "border-amber-600 text-amber-700 bg-amber-500/5";
  if (s === "inactive") return "border-red-600 text-red-600 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground";
}

function money(v?: number | null) {
  if (v === null || v === undefined) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function showErr(e: any) {
  const msg = e?.message ? String(e.message) : "Request failed";
  const code = e?.code ? String(e.code) : "";
  return toast.error(code ? `${msg} (${code})` : msg);
}

export default function CostCentersGrid({ onRowAction, selectedRow }: Props) {
  const [rows, setRows] = useState<CostCenter[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const cc = await getCostCenters();
      setRows((cc || []).map(toUI));
    } catch (e) {
      showErr(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => {
      return (
        (r.costCenterCode || "").toLowerCase().includes(s) ||
        (r.costCenterName || "").toLowerCase().includes(s) ||
        (r.costGroup || "").toLowerCase().includes(s) ||
        (r.costCenterType || "").toLowerCase().includes(s) ||
        (r.linkedDepartment || "").toLowerCase().includes(s) ||
        (r.currency || "").toLowerCase().includes(s)
      );
    });
  }, [rows, q]);

  const del = (row: CostCenter) => {
    showConfirmToast({
      title: "Delete Cost Center?",
      message: `Delete ${row.costCenterName} (${row.costCenterCode})?`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        try {
          await deleteCostCenter(row.ccUuid);
          toast.success("Cost center deleted.");
          load();
        } catch (e) {
          showErr(e);
        }
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="text-[11px] text-muted-foreground">
          {loading ? (
            <span className="font-medium">Loading…</span>
          ) : (
            <>
              Showing <span className="font-medium">{filtered.length}</span> cost centers
            </>
          )}
        </div>
        <div className="w-full md:w-[360px]">
          <SearchInput value={q} onChange={setQ} placeholder="Search code / name / group / dept..." />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-3 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((cc) => {
            const active = selectedRow && selectedRow.ccUuid === cc.ccUuid;

            return (
              <div
                key={cc.ccUuid}
                className={cn(
                  "border bg-[hsl(var(--card))] flex flex-col cursor-pointer select-none transition-all",
                  active
                    ? "border-[hsl(var(--primary))] border-l-[8px] pl-3"
                    : "border-[hsl(var(--border))] border-l-[3px] hover:border-[hsl(var(--primary))]"
                )}
                onClick={() => onRowAction("edit", cc)}
              >
                <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <span className="font-semibold">{cc.costCenterCode}</span>
                      <span>•</span>
                      <span>{cc.costGroup || "group-n/a"}</span>
                      <span>•</span>
                      <span>{cc.costCenterType || "type-n/a"}</span>
                    </div>
                    <div className="text-xs font-semibold truncate">{cc.costCenterName || "Unnamed"}</div>
                  </div>

                  <div className="flex flex-col items-end gap-1 text-[10px]" onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
                        title="Open PDF"
                        onClick={() => onRowAction("view", cc)}
                      >
                        <FileText className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
                        title="Assignments"
                        onClick={() => onRowAction("assign", cc)}
                      >
                        <Link2 className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
                        title="Edit"
                        onClick={() => onRowAction("edit", cc)}
                      >
                        <SquareArrowOutUpRight className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        className="btn-pressable border px-1.5 py-1 flex items-center justify-center"
                        title="Delete"
                        onClick={() => del(cc)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    <span className={cn("mt-1 px-1.5 py-[2px] text-[10px] border", badge(cc.status))}>
                      {(cc.status || "unknown").toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="px-3 py-2 flex-1 flex flex-col justify-between text-[11px]">
                  <div className="space-y-1 text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Wallet className="w-3 h-3" />
                      <span>
                        Budget: {money(cc.annualBudget)} {cc.currency || ""}
                      </span>
                    </div>

                    {!!cc.remarks && (
                      <div className="flex items-start gap-1">
                        <Info className="w-3 h-3 mt-[1px]" />
                        <span className="line-clamp-2">{cc.remarks}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 pt-2 border-t text-[10px] text-muted-foreground flex items-center justify-between gap-2">
                    <span className="truncate">
                      {cc.linkedDepartment ? `Dept: ${cc.linkedDepartment}` : "Dept: —"}
                    </span>
                    <span className="whitespace-nowrap">{cc.validFrom ? `From: ${cc.validFrom}` : ""}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-xs text-muted-foreground px-1 py-6">No cost centers found.</div>
        )}
      </div>
    </div>
  );
}

(CostCentersGrid as any).formMeta = formMeta;
