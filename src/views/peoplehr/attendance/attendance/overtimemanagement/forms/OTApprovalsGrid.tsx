"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Search, ClipboardCheck } from "lucide-react";
import { DUMMY_OT_REQUESTS } from "./overtime.data";

export const otApprovalsMeta = {
  title: "OT Approvals",
  subtitle: "Supervisor queue: approve/reject with approved minutes + remarks.",
};

function pillTone(s: string) {
  if (s === "approved") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s === "pending") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (s === "rejected") return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

export default function OTApprovalsGrid({
  selectedRow,
  onRowAction,
}: {
  selectedRow?: RowData | null;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const [q, setQ] = useState("");
  const [onlyPending, setOnlyPending] = useState(true);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_OT_REQUESTS.filter((r) => {
      const st = String((r as any).status || "");
      if (onlyPending && st !== "pending") return false;

      if (!s) return true;
      const hay = [(r as any).requestNo, (r as any).empCode, (r as any).empName, (r as any).otType, (r as any).reason]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(s);
    });
  }, [q, onlyPending]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search request/employee…" className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]" />
          </div>

          <button
            onClick={() => setOnlyPending((p) => !p)}
            className={cn("border px-2 py-[3px] text-[11px] rounded-none", onlyPending ? "bg-amber-500/10 border-amber-600 text-amber-700 dark:text-amber-400" : "bg-[hsl(var(--card))]")}
          >
            Pending only
          </button>
        </div>

        <div className="text-xs text-muted-foreground inline-flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4" />
          Queue: <span className="font-medium text-foreground">{rows.length}</span>
        </div>
      </div>

      <div className="px-3 py-3">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Request</th>
                <th className="text-left font-semibold p-2">Employee</th>
                <th className="text-left font-semibold p-2">OT</th>
                <th className="text-left font-semibold p-2">Status</th>
                <th className="text-left font-semibold p-2 w-[120px]">Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r, idx) => {
                const isSel = selectedRow && (selectedRow as any).id === (r as any).id;
                const st = String((r as any).status || "—");
                return (
                  <tr key={String((r as any).id)} className={cn("border-b hover:bg-[hsl(var(--accent))]/20", isSel && "bg-[hsl(var(--accent))]/30")}>
                    <td className="p-2">{idx + 1}</td>
                    <td className="p-2">
                      <div className="font-semibold text-[12px]">{String((r as any).requestNo)}</div>
                      <div className="text-[11px] text-muted-foreground">{String((r as any).date)} • {String((r as any).otType)}</div>
                    </td>
                    <td className="p-2">
                      <div className="font-semibold text-[12px]">{String((r as any).empName)}</div>
                      <div className="text-[11px] text-muted-foreground">{String((r as any).empCode)} • {String((r as any).team)}</div>
                    </td>
                    <td className="p-2">
                      {String((r as any).fromTime)} → {String((r as any).toTime)}
                      <div className="text-[11px] text-muted-foreground truncate">{String((r as any).reason || "")}</div>
                    </td>
                    <td className="p-2">
                      <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pillTone(st))}>
                        {st.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-2">
                      <button
                        onClick={() => onRowAction("open", r)}
                        className="border bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}

              {!rows.length ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-xs text-muted-foreground">No items.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
