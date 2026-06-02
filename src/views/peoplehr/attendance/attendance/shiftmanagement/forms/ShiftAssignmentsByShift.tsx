"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import SmartAccordion, { type SmartAccordionItem } from "@/compos/other/SmartAccordion";
import { cn } from "@/lib/utils";
import { GitMerge, UsersRound } from "lucide-react";
import { SHIFTS } from "./ShiftAssignmentsGrid";

export const shiftAssignmentsByShiftMeta = {
  title: "Shift Assignments • By Shift",
  subtitle: "Quick view: each shift → teams assigned (click row for timeline).",
};

// minimal dummy, you can pass real rows later
const DUMMY: RowData[] = [
  {
    id: 1,
    status: "active",
    teamCode: "CORP-ADM",
    teamName: "Corporate Admin Team",
    businessUnit: "Corporate",
    site: "Ahmedabad",
    shiftCode: "GEN",
    shiftName: "General",
    shiftIn: "09:30",
    shiftOut: "18:30",
    effectiveFrom: "2025-01-01",
    effectiveTo: "",
    members: [],
    history: [],
  },
  {
    id: 2,
    status: "active",
    teamCode: "OPS-SEC",
    teamName: "Operations Security Team",
    businessUnit: "Operations",
    site: "Mundra",
    shiftCode: "NIT",
    shiftName: "Night",
    shiftIn: "22:00",
    shiftOut: "06:00",
    effectiveFrom: "2025-09-01",
    effectiveTo: "",
    members: [],
    history: [],
  },
];

export default function ShiftAssignmentsByShift({
  onRowAction,
  rows,
}: {
  onRowAction: (action: string, row: RowData) => void;
  rows?: RowData[];
}) {
  const data = rows?.length ? rows : DUMMY;

  const byShift = useMemo(() => {
    const map = new Map<string, RowData[]>();
    for (const r of data) {
      const k = String((r as any).shiftCode || "—");
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(r);
    }
    return map;
  }, [data]);

  const items: SmartAccordionItem[] = useMemo(() => {
    return SHIFTS.map((s) => {
      const list = byShift.get(s.code) || [];
      return {
        id: s.code,
        header: (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[13px] font-semibold truncate">{s.code} • {s.name}</div>
              <div className="text-[12px] text-muted-foreground truncate">
                {s.inTime}-{s.outTime} • Teams: <span className="text-foreground font-medium">{list.length}</span>
              </div>
            </div>
            <div className="text-[12px] text-muted-foreground shrink-0 flex items-center gap-1">
              <UsersRound className="w-4 h-4" />
            </div>
          </div>
        ),
        content: (
          <div className="space-y-2">
            {!list.length ? (
              <div className="text-[12px] text-muted-foreground">No teams assigned.</div>
            ) : (
              list.map((r, idx) => {
                const from = String((r as any).effectiveFrom || "—");
                const to = String((r as any).effectiveTo || "");
                return (
                  <div
                    key={String(r.id ?? idx)}
                    className={cn("border bg-[hsl(var(--card))] rounded-none px-3 py-2 cursor-pointer hover:border-[hsl(var(--primary))]")}
                    onClick={() => onRowAction("info", r)}
                  >
                    <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                      <GitMerge className="w-4 h-4" />
                      <span className="font-semibold text-foreground">{String((r as any).teamCode || "—")}</span>
                      <span className="text-foreground font-medium">{String((r as any).teamName || "—")}</span>
                      <span className="mx-1">•</span>
                      <span>{String((r as any).businessUnit || "—")} / {String((r as any).site || "—")}</span>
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
  }, [byShift, onRowAction]);

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))] p-3">
      <SmartAccordion items={items} mode="single" className="rounded-none" />
    </div>
  );
}

(ShiftAssignmentsByShift as any).formMeta = shiftAssignmentsByShiftMeta;
