// peoplehr/employees/employees/inactiveemployees/forms/InactiveEmployeeQuickPeek.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem } from "@/compos/other/SmartTimeline";
import { Button } from "@/components/ui/button";
import {
  User,
  Building2,
  Briefcase,
  CalendarClock,
  AlertTriangle,
  ShieldCheck,
  FileText,
  BadgeCheck,
  BadgeX,
} from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  row?: RowData | null;

  onViewDetails?: (row: RowData) => void;
  onRehire?: (row: RowData) => void;
};

function pillClass(status: string) {
  const s = status.toLowerCase();
  if (s.includes("closed")) return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s.includes("hold")) return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  if (s.includes("progress")) return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

function ynPill(yes: boolean) {
  return yes
    ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5"
    : "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
}

export default function InactiveEmployeeQuickPeek({
  open,
  onOpenChange,
  row,
  onViewDetails,
  onRehire,
}: Props) {
  const data = row || ({} as RowData);

  const name = String((data as any).fullName || "—");
  const code = String((data as any).empCode || "—");
  const bu = String((data as any).businessUnit || "—");
  const dept = String((data as any).department || "—");
  const desig = String((data as any).designation || "—");
  const loc = String((data as any).location || "—");
  const lwd = String((data as any).lastWorkingDate || "—");
  const reason = String((data as any).exitReason || "—");
  const exitType = String((data as any).exitType || "—");
  const settlement = String((data as any).settlementStatus || "—");
  const ffs = String((data as any).ffsStatus || "—");
  const relieving = String((data as any).relievingLetter || "—");
  const notes = String((data as any).notes || "");
  const rehireEligible = String((data as any).rehireEligible || "no").toLowerCase() === "yes";

  const risk =
    reason.toLowerCase() === "absconded" ||
    settlement.toLowerCase().includes("hold") ||
    notes.toLowerCase().includes("not returned");

  const docs = useMemo(
    () => [
      {
        key: "Relieving Letter",
        value: relieving,
        ok: relieving.toLowerCase().includes("submitted") || relieving.toLowerCase().includes("issued"),
      },
      {
        key: "Final Settlement",
        value: settlement,
        ok: settlement.toLowerCase().includes("closed"),
      },
      {
        key: "FFS Sheet",
        value: ffs,
        ok: ffs.toLowerCase().includes("closed") || ffs.toLowerCase().includes("done"),
      },
      {
        key: "NOC",
        value: "Pending",
        ok: false,
      },
    ],
    [relieving, settlement, ffs]
  );

  const timelineItems: TimelineItem[] = useMemo(() => {
    const items: TimelineItem[] = [
      {
        id: "t1",
        title: "Exit initiated",
        sub: `Reason: ${reason} • Type: ${exitType}`,
        time: lwd ? `Last working: ${lwd}` : "",
        tone: "ok",
        icon: CalendarClock,
      },
      {
        id: "t2",
        title: "Handover checklist",
        sub: "Assets / access / manager handover",
        time: "Status: In progress",
        tone: risk ? "warn" : "info",
        icon: Briefcase,
      },
      {
        id: "t3",
        title: "IT & Admin closure",
        sub: "Email disable, access return, device return",
        time: risk ? "Attention needed" : "Tracking",
        tone: risk ? "warn" : "info",
        icon: Building2,
      },
      {
        id: "t4",
        title: "Final settlement",
        sub: `Settlement: ${settlement}`,
        time: `FFS: ${ffs}`,
        tone: settlement.toLowerCase().includes("closed")
          ? "ok"
          : settlement.toLowerCase().includes("hold")
          ? "bad"
          : "warn",
        icon: ShieldCheck,
      },
      {
        id: "t5",
        title: "Documents issued",
        sub: `Relieving: ${relieving}`,
        time: "Docs audit",
        tone: relieving.toLowerCase().includes("submitted") ? "ok" : "warn",
        icon: FileText,
      },
    ];
    return items;
  }, [reason, exitType, lwd, settlement, ffs, relieving, risk]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={`Quick Peek – ${name}`}
      subtitle={`${code} • ${bu} • ${dept}`}
      width={520}
      showClose
      footer={
        row ? (
          <div className="w-full flex items-center justify-between gap-2">
            <div className="text-[11px] text-muted-foreground">
              Rehire:{" "}
              <span className={cn("border px-2 py-[2px] rounded-none", ynPill(rehireEligible))}>
                {rehireEligible ? "Eligible" : "No"}
              </span>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="rounded-none h-7 text-[11px]"
                onClick={() => row && onViewDetails?.(row)}
              >
                Open Exit Details
              </Button>
              <Button
                className={cn("rounded-none h-7 text-[11px]", !rehireEligible && "opacity-50")}
                onClick={() => rehireEligible && row && onRehire?.(row)}
              >
                Start Rehire
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {!row ? (
        <div className="text-xs text-muted-foreground">Select an employee.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* top card */}
          <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="border w-10 h-10 flex items-center justify-center bg-[hsl(var(--background))] rounded-none">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>

                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{name}</div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {code} • {desig} • {loc}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className={cn("border px-2 py-[2px] text-[11px] rounded-none", pillClass(settlement))}>
                      Settlement: {settlement}
                    </span>
                    <span className={cn("border px-2 py-[2px] text-[11px] rounded-none", pillClass(ffs))}>
                      FFS: {ffs}
                    </span>
                    <span className="border px-2 py-[2px] text-[11px] rounded-none">
                      LWD: <span className="font-medium">{lwd}</span>
                    </span>
                    <span className="border px-2 py-[2px] text-[11px] rounded-none">
                      Reason: <span className="font-medium">{reason}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={cn(
                  "border px-2 py-[2px] text-[11px] rounded-none inline-flex items-center gap-1",
                  risk ? "border-red-600 text-red-700 bg-red-500/5" : "border-green-600 text-green-700 bg-green-500/5"
                )}
              >
                {risk ? <AlertTriangle className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                {risk ? "Attention" : "Ok"}
              </div>
            </div>

            {notes ? (
              <div className="mt-3 text-[11px] border bg-[hsl(var(--background))] p-2 rounded-none text-muted-foreground">
                {notes}
              </div>
            ) : null}
          </div>

          {/* docs flags */}
          <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
            <div className="text-xs font-semibold mb-2">Key Documents</div>

            <div className="grid grid-cols-1 gap-2">
              {docs.map((d) => (
                <div key={d.key} className="border px-2 py-2 rounded-none flex items-center justify-between">
                  <div className="text-[11px] font-medium">{d.key}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-muted-foreground">{d.value}</span>
                    {d.ok ? (
                      <BadgeCheck className="w-4 h-4 text-green-600" />
                    ) : (
                      <BadgeX className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* timeline */}
          <SmartTimeline
            title="Exit Timeline"
            subtitle="Quick audit trail (dummy now, bind later)"
            items={timelineItems}
          />
        </div>
      )}
    </SmartDrawer>
  );
}
