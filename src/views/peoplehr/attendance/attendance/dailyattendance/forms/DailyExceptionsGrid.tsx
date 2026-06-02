"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Search, AlertTriangle, ListTree, Pencil } from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { DUMMY_DAILY } from "./dailyAttendance.data";

export const dailyExceptionsMeta = {
  title: "Daily Attendance Exceptions",
  subtitle: "Missing punch, geo mismatch, wrong shift, late, and other exception cases.",
};

export default function DailyExceptionsGrid({
  selectedRow,
  onRowAction,
}: {
  selectedRow?: RowData | null;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_DAILY.filter((r) => ((r as any).exceptions || []).length).filter((r) => {
      if (!s) return true;
      const hay = [(r as any).empCode, (r as any).empName, ...((r as any).exceptions || [])].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(s);
    });
  }, [q]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
        <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee/exception…" className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]" />
        </div>
        <div className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{rows.length}</span> exceptions
        </div>
      </div>

      <div className="px-3 py-3">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Employee</th>
                <th className="text-left font-semibold p-2">Exception</th>
                <th className="text-left font-semibold p-2 w-[170px]">Actions</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r, idx) => {
                const isSel = selectedRow && (selectedRow as any).id === (r as any).id;
                const ex = ((r as any).exceptions || []) as string[];

                return (
                  <tr key={String((r as any).id || idx)} className={cn("border-b hover:bg-[hsl(var(--accent))]/20", isSel && "bg-[hsl(var(--accent))]/30")}>
                    <td className="p-2">{idx + 1}</td>
                    <td className="p-2">
                      <div className="font-semibold text-[12px]">{String((r as any).empName || "—")}</div>
                      <div className="text-[11px] text-muted-foreground">{String((r as any).empCode || "—")} • {String((r as any).team || "—")}</div>
                    </td>
                    <td className="p-2">
                      <div className="inline-flex items-center gap-2 text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-[12px]">{ex.join(", ")}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-1">
                        <IconButton title="Timeline" onClick={() => onRowAction("timeline", r)}>
                          <ListTree className="w-4 h-4" />
                        </IconButton>
                        <IconButton title="Mark / Fix" onClick={() => onRowAction("mark", r)}>
                          <Pencil className="w-4 h-4" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!rows.length ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-xs text-muted-foreground">
                    No exceptions.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
