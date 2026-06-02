// peoplehr/employees/safety/incidentsaccidents/forms/IncidentsInfoDrawer.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem, type TimelineTone } from "@/compos/other/SmartTimeline";
import { Siren, FileText, BadgeCheck, ShieldAlert, ShieldCheck, UserRound, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";

type FlowEvent = {
  id: string;
  when: string;
  title: string;
  sub?: string;
  tone?: TimelineTone;
};

function tonePill(t?: TimelineTone) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
}

function buildDefaultFlow(row: RowData): FlowEvent[] {
  const dt = String((row as any).incidentDate || "2025-12-01");
  const code = String((row as any).incidentCode || "");
  const rep = String((row as any).reportedBy || "—");
  const status = String((row as any).status || "OPEN").toUpperCase();

  const items: FlowEvent[] = [
    { id: "rpt", when: `${dt} 10:10`, title: "Incident reported", sub: `By: ${rep} • ${code}`, tone: "warn" },
    { id: "triage", when: `${dt} 10:45`, title: "Triage & containment", sub: "Immediate action recorded (dummy)", tone: "info" },
    { id: "inv", when: `${dt} 15:20`, title: "Investigation started", sub: "Assign investigator (dummy)", tone: "info" },
    { id: "cap", when: `${dt} 18:05`, title: "Corrective action planned", sub: "CAPA entry (dummy)", tone: "ok" },
  ];

  if (status === "CLOSED") {
    items.push({ id: "cls", when: `${dt} 19:30`, title: "Incident closed", sub: "Closure approved (dummy)", tone: "ok" });
  } else {
    items.push({ id: "open", when: `${dt} 19:30`, title: "Pending closure", sub: "Awaiting CAPA completion", tone: "warn" });
  }

  return items;
}

function toTimeline(items: FlowEvent[]): TimelineItem[] {
  return items.map((x) => {
    const icon =
      x.title.toLowerCase().includes("reported") ? Siren :
      x.title.toLowerCase().includes("attachment") ? FileText :
      x.title.toLowerCase().includes("closed") ? ShieldCheck :
      x.title.toLowerCase().includes("pending") ? ShieldAlert :
      BadgeCheck;

    return {
      id: x.id,
      title: x.title,
      sub: x.sub || "",
      time: x.when,
      tone: x.tone ?? "info",
      icon,
    };
  });
}

export default function IncidentsInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const flow = useMemo(() => (row ? buildDefaultFlow(row) : []), [row]);
  const timelineItems = useMemo(() => toTimeline(flow), [flow]);

  const docUrl = String((row as any)?.docUrl || "");
  const status = String((row as any)?.status || "—").toUpperCase();

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Incident Info"
      subtitle={row ? `${String((row as any).incidentCode || "—")} • ${String((row as any).incidentTitle || "—")}` : ""}
      width={980}
    >
      {!row ? (
        <div className="text-[12px] text-muted-foreground">No record selected.</div>
      ) : (
        <div className="space-y-3">
          <div className="border bg-[hsl(var(--card))] p-3 rounded-none">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] text-muted-foreground flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-foreground">{String((row as any).incidentCode || "—")}</span>
                  <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", tonePill(status === "CLOSED" ? "ok" : "warn"))}>
                    {status}
                  </span>
                  <span className="border px-2 py-[2px] rounded-none text-[11px]">
                    {String((row as any).incidentType || "—")} • {String((row as any).severity || "—")}
                  </span>
                </div>

                <div className="text-[13px] font-semibold truncate mt-1">{String((row as any).incidentTitle || "—")}</div>

                <div className="text-[12px] text-muted-foreground mt-1 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="w-4 h-4" />
                    {String((row as any).incidentDate || "—")} {String((row as any).incidentTime || "")}
                  </span>
                  <span className="mx-1">•</span>
                  <span className="inline-flex items-center gap-1">
                    <UserRound className="w-4 h-4" />
                    {String((row as any).reportedBy || "—")}
                  </span>
                </div>

                <div className="text-[12px] text-muted-foreground mt-1">
                  Location: <span className="text-foreground font-medium">{String((row as any).location || "—")}</span>
                  <span className="mx-2">•</span>
                  Dept: <span className="text-foreground font-medium">{String((row as any).department || "—")}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none h-8 text-[12px]"
                  disabled={!docUrl}
                  onClick={() => {
                    if (!docUrl) return;
                    window.open(docUrl, "_blank", "noopener,noreferrer");
                  }}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Open Attachment
                </Button>
              </div>
            </div>
          </div>

          <SmartTimeline
            title="Workflow Timeline"
            subtitle="Reported → Investigation → Corrective Action → Closure (dummy flow now)"
            items={timelineItems}
          />
        </div>
      )}
    </SmartDrawer>
  );
}
