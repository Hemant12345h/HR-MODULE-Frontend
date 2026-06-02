"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { cn } from "@/lib/utils";
import { Clock3, Fingerprint, MapPin, Pencil, BadgeCheck } from "lucide-react";

type EventType = "punch" | "import" | "manual" | "approval";

function tagTone(t: EventType) {
  if (t === "punch") return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
  if (t === "import") return "border-violet-600 text-violet-700 dark:text-violet-400 bg-violet-500/5";
  if (t === "manual") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
}

export default function DailyTimelineDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const timeline = useMemo(() => {
    if (!row) return [];

    // dummy timeline: punches + import + manual override placeholder
    const out: Array<{ t: string; type: EventType; title: string; meta?: string }> = [];

    if ((row as any).bioImported) {
      out.push({
        t: "09:15",
        type: "import",
        title: "Biometric import batch processed",
        meta: `Batch: ${(row as any).bioBatch || "—"} • Device: ${(row as any).bioDevice || "—"}`,
      });
    }

    if ((row as any).inTime) {
      out.push({
        t: String((row as any).inTime),
        type: "punch",
        title: "IN punch recorded",
        meta: `Source: ${(row as any).source || "—"}`,
      });
    }

    if ((row as any).outTime) {
      out.push({
        t: String((row as any).outTime),
        type: "punch",
        title: "OUT punch recorded",
        meta: `Source: ${(row as any).source || "—"}`,
      });
    }

    if ((row as any).geoRequired) {
      out.push({
        t: "—",
        type: "punch",
        title: "Geo verification",
        meta: (row as any).geoVerified ? `Verified • Zone: ${(row as any).geoZone || "—"}` : `Mismatch • ${(row as any).geoReason || "Reason not captured"}`,
      });
    }

    if ((row as any).supervisorRemark) {
      out.push({
        t: "—",
        type: "manual",
        title: "Supervisor remark/override",
        meta: String((row as any).supervisorRemark),
      });
    }

    out.push({
      t: "—",
      type: "approval",
      title: "Audit trail",
      meta: "Approvals will appear here (regularization/OT/attendance override).",
    });

    return out;
  }, [row]);

  return (
    <SmartDrawer open={open} onOpenChange={onOpenChange} title="Day Timeline" subtitle="Punches • Imports • Changes • Approvals">
      <div className="p-3 md:p-4">
        {!row ? (
          <div className="text-xs text-muted-foreground">No selection.</div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
              <div className="text-[13px] font-semibold">
                {String((row as any).empName || "—")}
                <span className="text-muted-foreground font-normal"> • {String((row as any).empCode || "—")}</span>
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Date: {String((row as any).date || "—")} • Shift: {String((row as any).shift || "—")} • Status: {String((row as any).status || "—")}
              </div>

              <div className="mt-2 text-[11px] text-muted-foreground flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2"><Clock3 className="w-4 h-4" /> {String((row as any).inTime || "—")} → {String((row as any).outTime || "—")}</span>
                <span className="inline-flex items-center gap-2"><Fingerprint className="w-4 h-4" /> {(row as any).bioImported ? "Biometric Imported" : "Biometric —"}</span>
                <span className="inline-flex items-center gap-2"><MapPin className="w-4 h-4" /> {(row as any).geoRequired ? ((row as any).geoVerified ? "Geo Verified" : "Geo Mismatch") : "Geo N/A"}</span>
              </div>
            </div>

            <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden">
              <div className="px-3 py-2 border-b text-[12px] font-semibold">Timeline</div>

              <div className="p-3 flex flex-col gap-2">
                {timeline.map((e, idx) => (
                  <div key={idx} className="border bg-[hsl(var(--background))] p-3 rounded-none">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold truncate">{e.title}</div>
                        {e.meta ? <div className="text-[11px] text-muted-foreground mt-1">{e.meta}</div> : null}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", tagTone(e.type))}>
                          {e.type.toUpperCase()}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{e.t}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {!timeline.length ? (
                  <div className="text-xs text-muted-foreground">No events.</div>
                ) : null}
              </div>
            </div>

            <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
              <div className="text-[12px] font-semibold inline-flex items-center gap-2">
                <Pencil className="w-4 h-4" />
                Notes
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Use “Mark / Override” to fix missing punches, geo mismatch, wrong shift, etc. This will append to audit trail.
              </div>
              <div className="mt-2 inline-flex items-center gap-2 text-[11px] text-muted-foreground">
                <BadgeCheck className="w-4 h-4" />
                Approvals integration: Regularization/OT/Override workflow hooks.
              </div>
            </div>
          </div>
        )}
      </div>
    </SmartDrawer>
  );
}
