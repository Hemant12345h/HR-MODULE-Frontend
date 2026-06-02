"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { MapPin, Search, ShieldCheck, ShieldAlert } from "lucide-react";
import { DUMMY_GEO_PUNCHES } from "./dailyAttendance.data";

export const geoMeta = {
  title: "Geo Location Attendance",
  subtitle: "Geo punches with fence validation (zone/lat/lng/accuracy).",
};

export default function GeoAttendanceView({
  onOpenTimeline,
}: {
  onOpenTimeline?: (row: RowData) => void;
}) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_GEO_PUNCHES.filter((r) => {
      if (!s) return true;
      const hay = [(r as any).empCode, (r as any).empName, (r as any).zone, (r as any).device, (r as any).punchType]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(s);
    });
  }, [q]);

  return (
    <div className="w-full h-full p-3 md:p-4">
      <div className="max-w-6xl mx-auto flex flex-col gap-3">
        <div className="border bg-[hsl(var(--card))] p-3 rounded-none flex items-center justify-between gap-2">
          <div className="text-[13px] font-semibold inline-flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Geo punches
          </div>

          <div className="border bg-[hsl(var(--background))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee/zone…" className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]" />
          </div>
        </div>

        <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden">
          <div className="p-3">
            <table className="w-full text-xs border">
              <thead className="bg-[hsl(var(--background))]">
                <tr className="border-b">
                  <th className="text-left font-semibold p-2">Employee</th>
                  <th className="text-left font-semibold p-2">Punch</th>
                  <th className="text-left font-semibold p-2">Zone</th>
                  <th className="text-left font-semibold p-2">Lat/Lng</th>
                  <th className="text-left font-semibold p-2">Accuracy</th>
                  <th className="text-left font-semibold p-2">Fence</th>
                  <th className="text-left font-semibold p-2 w-[120px]">Open</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((r) => {
                  const ok = !!(r as any).withinFence;
                  return (
                    <tr key={String((r as any).id)} className="border-b">
                      <td className="p-2">
                        <div className="font-semibold text-[12px]">{String((r as any).empName)}</div>
                        <div className="text-[11px] text-muted-foreground">{String((r as any).empCode)}</div>
                      </td>
                      <td className="p-2">
                        <span className="border px-2 py-[2px] rounded-none text-[11px]">{String((r as any).punchType)}</span>
                        <span className="ml-2 text-muted-foreground">{String((r as any).time)}</span>
                      </td>
                      <td className="p-2 text-muted-foreground">{String((r as any).zone || "—")}</td>
                      <td className="p-2 text-muted-foreground">
                        {Number((r as any).lat).toFixed(4)}, {Number((r as any).lng).toFixed(4)}
                      </td>
                      <td className="p-2 text-muted-foreground">{String((r as any).accuracyM || "—")} m</td>
                      <td className="p-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px] inline-flex items-center gap-2",
                          ok ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5" : "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5"
                        )}>
                          {ok ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                          {ok ? "Within fence" : "Outside fence"}
                        </span>
                      </td>
                      <td className="p-2">
                        <button onClick={() => onOpenTimeline?.(r)} className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none">
                          Timeline
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {!rows.length ? (
                  <tr><td colSpan={7} className="p-6 text-center text-xs text-muted-foreground">No punches</td></tr>
                ) : null}
              </tbody>
            </table>

            <div className="mt-3 text-[11px] text-muted-foreground">
              ✅ API integration: geo punches by date + employee + fence config (zone polygon/radius).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
