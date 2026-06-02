"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { cn } from "@/lib/utils";
import { Fingerprint, MapPin, Pencil, BadgeCheck, ListTree } from "lucide-react";

type TType = "BIO" | "GEO" | "MAN" | "REQ" | "APR";

function tone(t: TType) {
  if (t === "BIO") return "border-violet-600 text-violet-700 dark:text-violet-400 bg-violet-500/5";
  if (t === "GEO") return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
  if (t === "MAN") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "REQ") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
}

export default function RegularizationTimelineDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const punches = useMemo(() => (((row as any)?.punches || []) as any[]), [row]);
  const changes = useMemo(() => (((row as any)?.changes || []) as any[]), [row]);

  return (
    <SmartDrawer open={open} onOpenChange={onOpenChange} title="Day Timeline" subtitle="Punches • Request • Approval • Audit">
      <div className="p-3 md:p-4">
        {!row ? (
          <div className="text-xs text-muted-foreground">No selection.</div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
              <div className="text-[13px] font-semibold">
                {String((row as any).empName)} <span className="text-muted-foreground font-normal">• {String((row as any).empCode)}</span>
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Date: {String((row as any).date)} • Type: {String((row as any).type)} • Status: {String((row as any).status).toUpperCase()}
              </div>

              <div className="mt-2 grid grid-cols-12 gap-2 text-[11px]">
                <div className="col-span-12 md:col-span-6 border bg-[hsl(var(--background))] p-2 rounded-none">
                  <div className="font-semibold">Current</div>
                  <div className="text-muted-foreground mt-1">
                    {String((row as any).currentIn || "—")} → {String((row as any).currentOut || "—")} • {String((row as any).currentShift || "—")} • {String((row as any).currentStatus || "—")}
                  </div>
                </div>
                <div className="col-span-12 md:col-span-6 border bg-[hsl(var(--background))] p-2 rounded-none">
                  <div className="font-semibold">Requested</div>
                  <div className="text-muted-foreground mt-1">
                    {String((row as any).requestedIn || "—")} → {String((row as any).requestedOut || "—")} • {String((row as any).requestedShift || "—")} • {String((row as any).requestedStatus || "—")}
                  </div>
                </div>
              </div>
            </div>

            <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden">
              <div className="px-3 py-2 border-b text-[12px] font-semibold inline-flex items-center gap-2">
                <ListTree className="w-4 h-4" />
                Timeline
              </div>

              <div className="p-3 flex flex-col gap-2">
                {(punches || []).map((p, idx) => (
                  <div key={`p-${idx}`} className="border bg-[hsl(var(--background))] p-3 rounded-none">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold truncate">{String(p.label || "Punch")}</div>
                        <div className="text-[11px] text-muted-foreground mt-1">
                          {p.type === "BIO" ? <Fingerprint className="w-4 h-4 inline mr-2" /> : <MapPin className="w-4 h-4 inline mr-2" />}
                          Source: {String(p.type)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", tone(p.type))}>
                          {String(p.type)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{String(p.t || "—")}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {(changes || []).map((c, idx) => (
                  <div key={`c-${idx}`} className="border bg-[hsl(var(--background))] p-3 rounded-none">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold truncate">{String(c.label || "Change")}</div>
                        <div className="text-[11px] text-muted-foreground mt-1 inline-flex items-center gap-2">
                          {c.type === "APR" ? <BadgeCheck className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                          By: {String(c.by || "—")}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", tone(c.type))}>
                          {String(c.type)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{String(c.t || "—")}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {!punches?.length && !changes?.length ? (
                  <div className="text-xs text-muted-foreground">No events.</div>
                ) : null}
              </div>
            </div>

            <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
              <div className="text-[12px] font-semibold">Reason / Attachment</div>
              <div className="text-[11px] text-muted-foreground mt-1">{String((row as any).reason || "—")}</div>
              <div className="text-[11px] text-muted-foreground mt-2">Attachment: {String((row as any).attachRef || "—")}</div>
            </div>
          </div>
        )}
      </div>
    </SmartDrawer>
  );
}
