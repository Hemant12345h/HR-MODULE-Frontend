"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem } from "@/compos/other/SmartTimeline";
import { UsersRound, ArrowRightLeft, BadgeCheck, BadgeX, Info, Building2, MapPin } from "lucide-react";

type Move = {
  id: string;
  when: string;
  title: string; // "Joined team" / "Moved team" / "Left team"
  by?: string;
  notes?: string;
  tone?: "ok" | "warn" | "bad" | "info";
};

function toTimeline(items: Move[]): TimelineItem[] {
  return items.map((m) => ({
    id: m.id,
    title: m.title,
    sub: [m.by ? `By: ${m.by}` : "", m.notes ? m.notes : ""].filter(Boolean).join(" • "),
    time: m.when,
    tone: m.tone ?? "info",
    icon: m.title.toLowerCase().includes("left")
      ? BadgeX
      : m.title.toLowerCase().includes("joined")
      ? BadgeCheck
      : ArrowRightLeft,
  }));
}

export default function TeamMembershipInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const teamCode = String((row as any)?.teamCode || "—");
  const teamName = String((row as any)?.teamName || "—");
  const bu = String((row as any)?.businessUnit || "—");
  const site = String((row as any)?.site || "—");
  const notes = String((row as any)?.notes || "");
  const members = Array.isArray((row as any)?.members) ? (row as any).members : [];

  const history = useMemo<Move[]>(() => {
    const h = (row as any)?.history;
    if (Array.isArray(h) && h.length) return h;
    // dummy timeline if none
    return [
      { id: "m1", when: "2025-01-01 10:00", title: "Team membership created", by: "HR Admin", notes: `${teamCode}`, tone: "ok" },
      { id: "m2", when: "2025-02-01 12:10", title: "Member joined team", by: "HR Admin", notes: "Added new member", tone: "info" },
    ];
  }, [row, teamCode]);

  const timeline = useMemo(() => toTimeline(history), [history]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Team Membership"
      subtitle={row ? `${teamCode} • ${teamName}` : ""}
      width={980}
    >
      {!row ? (
        <div className="text-xs text-muted-foreground">No team selected.</div>
      ) : (
        <div className="space-y-3">
          <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{teamName}</div>
                <div className="mt-1 text-xs text-muted-foreground flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">{teamCode}</span>
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-4 h-4" /> {bu}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {site}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UsersRound className="w-4 h-4" /> Members:{" "}
                    <span className="text-foreground font-medium">{members.length}</span>
                  </span>
                </div>

                {notes ? (
                  <div className="mt-2 text-xs text-muted-foreground flex items-start gap-2">
                    <Info className="w-4 h-4 mt-[2px]" />
                    <span className="line-clamp-2">{notes}</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="border bg-[hsl(var(--card))] rounded-none overflow-auto">
            <div className="px-3 py-2 border-b">
              <div className="text-sm font-semibold">Current Members</div>
              <div className="text-xs text-muted-foreground">Employee → Team mapping.</div>
            </div>

            <div className="p-3 overflow-auto">
              <table className="w-full border-collapse text-xs min-w-[820px]">
                <thead>
                  <tr className="border-b bg-[hsl(var(--background))]">
                    <th className="text-left p-2 w-[70px]">S.No</th>
                    <th className="text-left p-2 w-[140px]">Emp Code</th>
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2 w-[160px]">Role</th>
                    <th className="text-left p-2 w-[140px]">From</th>
                    <th className="text-left p-2 w-[140px]">To</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m: any, idx: number) => (
                    <tr key={`${m.empCode}_${idx}`} className="border-b">
                      <td className="p-2">{idx + 1}</td>
                      <td className="p-2">{String(m.empCode || "—")}</td>
                      <td className="p-2">{String(m.name || m.empName || "—")}</td>
                      <td className="p-2">{String(m.role || "—")}</td>
                      <td className="p-2">{String(m.from || "—")}</td>
                      <td className={cn("p-2", !String(m.to || "") ? "text-muted-foreground" : "")}>{String(m.to || "—")}</td>
                    </tr>
                  ))}
                  {!members.length ? (
                    <tr>
                      <td colSpan={6} className="p-3 text-center text-xs text-muted-foreground">
                        No members.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          <SmartTimeline
            title="Membership Timeline"
            subtitle="Track join/move/exit (dummy timeline now)."
            items={timeline}
          />
        </div>
      )}
    </SmartDrawer>
  );
}
