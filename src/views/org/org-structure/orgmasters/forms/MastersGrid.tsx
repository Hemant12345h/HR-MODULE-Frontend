"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import SearchInput from "@/compos/other/SearchInput";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { RefreshCcw, SquareArrowOutUpRight, Trash2, Lock } from "lucide-react";

import { orgMasterData, type OrgMasterDef, type OrgMasterItemUI } from "../orgmaster.data";

export default function MastersGrid({
  masterDef,
  rows,
  q,
  status,
  onChangeQ,
  onChangeStatus,
  onEdit,
  onRefresh,
}: {
  masterDef: OrgMasterDef | null;
  rows: OrgMasterItemUI[];
  q: string;
  status: "all" | "active" | "inactive";
  onChangeQ: (v: string) => void;
  onChangeStatus: (v: "all" | "active" | "inactive") => void;
  onEdit: (row: OrgMasterItemUI) => void;
  onRefresh: () => void;
}) {
  const title = masterDef?.label || "Master";
  const desc = masterDef?.description || "Maintain dropdown values.";

  const del = (r: OrgMasterItemUI) => {
    showConfirmToast({
      title: "Delete value?",
      message: `Delete "${r.label}" (${r.code})?`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        try {
          await orgMasterData.deleteItem(r.itemUUID);
          toast.success("Deleted.");
          onRefresh();
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
        }
      },
    });
  };

  const tableRows = useMemo(() => rows, [rows]);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">
            {title}
            {masterDef?.scope ? (
              <span className="ml-2 text-[10px] px-2 py-[2px] border rounded-none text-muted-foreground">
                {masterDef.scope.toUpperCase()}
              </span>
            ) : null}
          </div>
          <div className="text-[11px] text-muted-foreground truncate">{desc}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-[220px]">
            <SearchInput value={q} onChange={onChangeQ} placeholder="Search code/label/value..." />
          </div>

          <select
            className="border bg-[hsl(var(--background))] px-2 py-2 text-xs rounded-none"
            value={status}
            onChange={(e) => onChangeStatus(e.target.value as any)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="button"
            className="btn-pressable border px-3 py-2 text-xs flex items-center gap-2 rounded-none"
            onClick={onRefresh}
            title="Refresh"
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 bg-[hsl(var(--background))] z-10">
            <tr className="border-b">
              <th className="text-left px-3 py-2 text-xs font-semibold">Code</th>
              <th className="text-left px-3 py-2 text-xs font-semibold">Label</th>
              <th className="text-left px-3 py-2 text-xs font-semibold">Value</th>
              <th className="text-left px-3 py-2 text-xs font-semibold">Sort</th>
              <th className="text-left px-3 py-2 text-xs font-semibold">Status</th>
              <th className="text-right px-3 py-2 text-xs font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {tableRows.map((r) => (
              <tr key={r.itemUUID} className="border-b hover:bg-[hsl(var(--muted))]">
                <td className="px-3 py-2 text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    {r.isSystem ? <Lock className="w-3.5 h-3.5 text-muted-foreground" /> : null}
                    {r.code}
                  </div>
                </td>
                <td className="px-3 py-2 text-xs">{r.label}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{r.value || "—"}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{String(r.sortOrder ?? 0)}</td>
                <td className="px-3 py-2 text-xs">
                  <span
                    className={cn(
                      "border px-2 py-[2px] text-[10px]",
                      r.status === "active"
                        ? "border-green-600 text-green-600 bg-green-500/5"
                        : "border-red-600 text-red-600 bg-red-500/5"
                    )}
                  >
                    {(r.status || "active").toUpperCase()}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="btn-pressable border px-2 py-2"
                      title="Edit"
                      onClick={() => onEdit(r)}
                    >
                      <SquareArrowOutUpRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="btn-pressable border px-2 py-2"
                      title="Delete"
                      onClick={() => del(r)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!tableRows.length && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-xs text-muted-foreground">
                  No values found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
