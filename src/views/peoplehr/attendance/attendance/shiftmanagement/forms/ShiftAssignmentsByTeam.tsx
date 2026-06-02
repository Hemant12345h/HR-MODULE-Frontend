"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import SmartAccordion, { type SmartAccordionItem } from "@/compos/other/SmartAccordion";
import { cn } from "@/lib/utils";
import { UsersRound, GitMerge } from "lucide-react";
import { TEAMS, SHIFTS } from "./ShiftAssignmentsGrid";
import ShiftAssignmentsGridMetaSource from "./ShiftAssignmentsGrid";

export const shiftAssignmentsByTeamMeta = {
  title: "Shift Assignments • By Team",
  subtitle: "Quick view: each team → assigned shift periods (click row for timeline).",
};

// reuse dummy data from grid by importing default grid module and extracting its internal DUMMY is not safe.
// so we build a local dummy copy from teams/shifts (minimal).
function buildQuickRows(): RowData[] {
  // @ts-ignore
  const gridAny = ShiftAssignmentsGridMetaSource as any;
  const maybeD = gridAny?.__DUMMY;
  if (Array.isArray(maybeD) && maybeD.length) return maybeD;

  // fallback: minimal
  return [
    {
      id: 1,
      status: "active",
      teamCode: "CORP-ADM",
      teamName: "Corporate Admin Team",
      shiftCode: "GEN",
      shiftName: "General",
      shiftIn: "09:30",
      shiftOut: "18:30",
      businessUnit: "Corporate",
      site: "Ahmedabad",
      effectiveFrom: "2025-01-01",
      effectiveTo: "",
      members: [],
      history: [],
    },
  ];
}

export default function ShiftAssignmentsByTeam({
  onRowAction,
  rows,
}: {
  onRowAction: (action: string, row: RowData) => void;
  rows?: RowData[];
}) {
  const data = rows?.length ? rows : buildQuickRows();

  const byTeam = useMemo(() => {
    const map = new Map<string, RowData[]>();
    for (const r of data) {
      const k = String((r as any).teamCode || "—");
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(r);
    }
    return map;
  }, [data]);

  const items: SmartAccordionItem[] = useMemo(() => {
    return TEAMS.map((t) => {
      const list = byTeam.get(t.code) || [];
      const current = list[0];

      return {
        id: t.code,
        header: (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[13px] font-semibold truncate">{t.code} • {t.name}</div>
              <div className="text-[12px] text-muted-foreground truncate">
                {t.businessUnit} / {t.site} • Records: <span className="text-foreground font-medium">{list.length}</span>
              </div>
            </div>

            <div className="text-[12px] text-muted-foreground shrink-0 flex items-center gap-2">
              <UsersRound className="w-4 h-4" />
              {current ? (
                <span className="border px-2 py-[2px] rounded-none text-[11px]">
                  {String((current as any).shiftCode || "—")}
                </span>
              ) : (
                <span className="border px-2 py-[2px] rounded-none text-[11px]">—</span>
              )}
            </div>
          </div>
        ),
        content: (
          <div className="space-y-2">
            {!list.length ? (
              <div className="text-[12px] text-muted-foreground">No assignment records.</div>
            ) : (
              list.map((r, idx) => {
                const sc = String((r as any).shiftCode || "");
                const sh = SHIFTS.find((s) => s.code === sc);
                const from = String((r as any).effectiveFrom || "—");
                const to = String((r as any).effectiveTo || "");
                return (
                  <div
                    key={String(r.id ?? idx)}
                    className={cn(
                      "border bg-[hsl(var(--card))] rounded-none",
                      "px-3 py-2 cursor-pointer hover:border-[hsl(var(--primary))]"
                    )}
                    onClick={() => onRowAction("info", r)}
                  >
                    <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                      <GitMerge className="w-4 h-4" />
                      <span className="font-semibold text-foreground">{String((r as any).shiftCode || "—")}</span>
                      <span className="text-foreground font-medium">{String((r as any).shiftName || sh?.name || "—")}</span>
                      {sh ? <span className="text-muted-foreground">({sh.inTime}-{sh.outTime})</span> : null}
                      <span className="mx-1">•</span>
                      <span>
                        {from} {to ? `→ ${to}` : ""}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ),
      };
    });
  }, [byTeam, onRowAction]);

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))] p-3">
      <SmartAccordion items={items} mode="single" className="rounded-none" />
    </div>
  );
}

(ShiftAssignmentsByTeam as any).formMeta = shiftAssignmentsByTeamMeta;
