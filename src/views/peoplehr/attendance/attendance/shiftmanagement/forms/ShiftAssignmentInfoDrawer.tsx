"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem, type TimelineTone } from "@/compos/other/SmartTimeline";
import { BadgeCheck, ShieldAlert, GitMerge, UsersRound, CalendarClock } from "lucide-react";

type Hist = {
  id: string;
  when: string;
  title: string;
  fromShift?: string;
  toShift?: string;
  by?: string;
  notes?: string;
  tone?: TimelineTone;
};

function pillTone(s?: string) {
  const x = String(s || "").toLowerCase();
  if (x === "active") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (x === "inactive") return "border-zinc-500 text-zinc-700 dark:text-zinc-300 bg-zinc-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function toTimeline(history: Hist[], row: RowData): TimelineItem[] {
  const team = String((row as any).teamCode || "");
  const shift = String((row as any).shiftCode || "");
  const from = String((row as any).effectiveFrom || "");
  const to = String((row as any).effectiveTo || "");

  const assigned: Hist = {
    id: "auto1",
    when: `${from || "2025-01-01"} 10:00`,
    title: "Assigned",
    toShift: shift,
    by: "HR Admin",
    notes: `Team ${team} assigned to shift ${shift}`,
    tone: "ok",
  };

  const ended: Hist = {
    id: "auto2",
    when: `${to || "2025-01-01"} 18:00`,
    title: "Ended",
    fromShift: shift,
    toShift: "",
    by: "HR Admin",
    notes: "Assignment ended",
    tone: "bad",
  };

  const fallback: Hist[] = [assigned, ...(to ? [ended] : [])];
  const base: Hist[] =
    Array.isArray(history) && history.length ? history : fallback;

  return base.map((h) => {
    const sub = [
      h.fromShift && h.toShift
        ? `${h.fromShift} → ${h.toShift}`
        : h.toShift
        ? `Shift: ${h.toShift}`
        : h.fromShift
        ? `Shift: ${h.fromShift}`
        : "",
      h.by ? `By: ${h.by}` : "",
      h.notes ? h.notes : "",
    ]
      .filter(Boolean)
      .join(" • ");

    const icon = h.title.toLowerCase().includes("end")
      ? ShieldAlert
      : h.title.toLowerCase().includes("change")
      ? GitMerge
      : BadgeCheck;

    return {
      id: h.id,
      title: h.title,
      sub,
      time: h.when,
      tone: (h.tone ?? "info") as TimelineTone,
      icon,
    };
  });
}


export default function ShiftAssignmentInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const history = useMemo(() => ((row as any)?.history as Hist[]) || [], [row]);
  const timelineItems = useMemo(() => (row ? toTimeline(history, row) : []), [history, row]);

  const members = useMemo(() => {
    const m = (row as any)?.members;
    return Array.isArray(m) ? m : [];
  }, [row]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Assignment Info"
      subtitle={row ? `${String((row as any).teamCode || "—")} • ${String((row as any).teamName || "—")}` : ""}
      width={980}
    >
      {!row ? (
        <div className="text-[12px] text-muted-foreground">No record selected.</div>
      ) : (
        <div className="space-y-3">
          {/* summary */}
          <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-foreground">{String((row as any).teamCode || "—")}</span>
                  <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pillTone((row as any).status))}>
                    {String((row as any).status || "—").toUpperCase()}
                  </span>
                  <span className="border px-2 py-[2px] rounded-none text-[11px]">
                    Shift: {String((row as any).shiftCode || "—")}
                  </span>
                </div>

                <div className="text-[13px] font-semibold truncate mt-1">
                  {String((row as any).teamName || "—")}
                </div>

                <div className="text-[12px] text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <GitMerge className="w-4 h-4" />
                    {String((row as any).shiftName || "—")} ({String((row as any).shiftIn || "—")}-{String((row as any).shiftOut || "—")})
                  </span>
                  <span className="mx-1">•</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="w-4 h-4" />
                    {String((row as any).effectiveFrom || "—")}
                    {String((row as any).effectiveTo || "").trim() ? ` → ${String((row as any).effectiveTo)}` : ""}
                  </span>
                  <span className="mx-1">•</span>
                  <span className="inline-flex items-center gap-1">
                    <UsersRound className="w-4 h-4" />
                    Members: {members.length}
                  </span>
                </div>

                {String((row as any).notes || "").trim() ? (
                  <div className="text-[12px] text-muted-foreground mt-1">
                    Notes: <span className="text-foreground font-medium">{String((row as any).notes)}</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* members */}
          <div className="border bg-[hsl(var(--card))] rounded-none">
            <div className="px-3 py-2 border-b">
              <div className="text-[13px] font-semibold">Team Members</div>
              <div className="text-[12px] text-muted-foreground">Snapshot list (dummy now).</div>
            </div>

            <div className="p-3 overflow-auto">
              <table className="w-full border-collapse text-[12px] min-w-[720px]">
                <thead>
                  <tr className="border-b bg-[hsl(var(--background))]">
                    <th className="text-left p-2 w-[70px]">S.No</th>
                    <th className="text-left p-2 w-[140px]">Emp Code</th>
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2 w-[220px]">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m: any, i: number) => (
                    <tr key={`${m.empCode}_${i}`} className="border-b">
                      <td className="p-2">{i + 1}</td>
                      <td className="p-2">{String(m.empCode || "—")}</td>
                      <td className="p-2">{String(m.name || "—")}</td>
                      <td className="p-2">{String(m.role || "—")}</td>
                    </tr>
                  ))}
                  {!members.length ? (
                    <tr>
                      <td colSpan={4} className="p-3 text-[12px] text-muted-foreground">
                        No members (dummy).
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          {/* timeline */}
          <SmartTimeline
            title="Shift Change Timeline"
            subtitle="Track assignment changes over time."
            items={timelineItems}
          />
        </div>
      )}
    </SmartDrawer>
  );
}
