"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { CalendarClock, UsersRound, MapPin } from "lucide-react";

function pillTone(status: string) {
  if (status === "published") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (status === "draft") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

function buildDays(from?: string, to?: string, maxDays = 14) {
  if (!from || !to) return [];
  const a = new Date(from + "T00:00:00");
  const b = new Date(to + "T00:00:00");
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return [];
  const out: string[] = [];
  for (let d = new Date(a); d <= b && out.length < maxDays; d.setDate(d.getDate() + 1)) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    out.push(`${yyyy}-${mm}-${dd}`);
  }
  return out;
}

export default function RosterPlanInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const days = useMemo(() => buildDays((row as any)?.periodFrom, (row as any)?.periodTo), [row]);
  const status = String((row as any)?.status || "draft");

  const sampleSchedule = useMemo(() => {
    // dummy: alternate GEN/NIT, Sundays off label
    return days.map((d, i) => {
      const dt = new Date(d + "T00:00:00");
      const dow = dt.getDay(); // 0 Sun
      if (dow === 0) return { date: d, shift: "OFF", note: "Weekly off" };
      return { date: d, shift: i % 2 === 0 ? "GEN" : "NIT", note: "" };
    });
  }, [days]);

  return (
    <SmartDrawer open={open} onOpenChange={onOpenChange} title="Roster Info" subtitle="Period summary + sample schedule">
      <div className="p-3 md:p-4">
        {!row ? (
          <div className="text-xs text-muted-foreground">No selection.</div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground">{String((row as any).rosterCode || "—")}</span>
                    <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pillTone(status))}>
                      {status.toUpperCase()}
                    </span>
                    <span className="border px-2 py-[2px] rounded-none text-[11px]">
                      v{String((row as any).version || "—")}
                    </span>
                  </div>

                  <div className="text-[13px] font-semibold truncate mt-1">
                    {String((row as any).targetType || "—")} • {String((row as any).targetCode || "—")}
                  </div>

                  <div className="mt-2 text-[12px] text-muted-foreground flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2">
                      <CalendarClock className="w-4 h-4" />
                      {String((row as any).periodFrom || "—")} → {String((row as any).periodTo || "—")}
                    </span>

                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {String((row as any).businessUnit || "—")} • {String((row as any).site || "—")}
                    </span>

                    <span className="inline-flex items-center gap-2">
                      <UsersRound className="w-4 h-4" />
                      Template: {String((row as any).template || "—")}
                    </span>
                  </div>

                  {(row as any).notes ? (
                    <div className="mt-2 text-[12px] text-muted-foreground">
                      Notes: <span className="text-foreground">{String((row as any).notes)}</span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden">
              <div className="px-3 py-2 border-b text-[12px] font-semibold">Sample Schedule (first {sampleSchedule.length} days)</div>
              <div className="p-3">
                <div className="border rounded-none overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-[hsl(var(--background))]">
                      <tr className="border-b">
                        <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                        <th className="text-left font-semibold p-2">Date</th>
                        <th className="text-left font-semibold p-2">Shift</th>
                        <th className="text-left font-semibold p-2">Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sampleSchedule.map((x, idx) => (
                        <tr key={x.date} className="border-b">
                          <td className="p-2">{idx + 1}</td>
                          <td className="p-2">{x.date}</td>
                          <td className="p-2">
                            <span className="border px-2 py-[2px] rounded-none text-[11px]">{x.shift}</span>
                          </td>
                          <td className="p-2 text-muted-foreground">{x.note || "—"}</td>
                        </tr>
                      ))}
                      {!sampleSchedule.length ? (
                        <tr>
                          <td colSpan={4} className="p-6 text-center text-xs text-muted-foreground">
                            No schedule preview.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </SmartDrawer>
  );
}
