// peoplehr/employees/safety/medicalfitnessrecords/forms/MedicalFitnessInfoDrawer.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartTimeline, { type TimelineItem, type TimelineTone } from "@/compos/other/SmartTimeline";
import { FileText, BadgeCheck, ShieldAlert, CalendarClock, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type EventRow = {
  id: string;
  when: string;        // "YYYY-MM-DD HH:mm"
  title: string;
  sub?: string;
  tone?: TimelineTone; // ok/warn/bad/info
};

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function isExpired(validTo?: string) {
  const v = String(validTo || "").trim();
  if (!v) return false;
  return v < ymdToday();
}
function pillTone(row: RowData): TimelineTone {
  const vt = String((row as any).validTo || "");
  const fs = String((row as any).fitnessStatus || "").toUpperCase();
  if (fs === "UNFIT") return "bad";
  if (isExpired(vt)) return "bad";
  if (fs === "RESTRICTED") return "warn";
  return "ok";
}
function pillClass(t: TimelineTone) {
  if (t === "ok") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (t === "warn") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (t === "bad") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
}

function buildEvents(row: RowData): EventRow[] {
  const examDate = String((row as any).examDate || "2025-01-10");
  const validTo = String((row as any).validTo || "");
  const cert = String((row as any).certificateNo || "");
  const center = String((row as any).medicalCenter || "");
  const doc = String((row as any).docUrl || "");

  const items: EventRow[] = [
    { id: "created", when: `${examDate} 10:05`, title: "Record created", sub: "By: HR/Safety", tone: "info" },
    { id: "exam", when: `${examDate} 11:10`, title: "Medical exam completed", sub: center ? `Center: ${center}` : "", tone: "ok" },
  ];

  items.push({
    id: "cert",
    when: `${examDate} 12:15`,
    title: doc ? "Certificate attached" : "Certificate missing",
    sub: cert ? `Cert: ${cert}` : "",
    tone: doc ? "ok" : "warn",
  });

  if (validTo) {
    items.push({
      id: "validto",
      when: `${validTo} 00:00`,
      title: "Validity tracked",
      sub: `Valid To: ${validTo}`,
      tone: isExpired(validTo) ? "bad" : "info",
    });
  }

  if (isExpired(validTo)) {
    items.push({
      id: "expired",
      when: `${validTo || ymdToday()} 09:00`,
      title: "Expired",
      sub: "Renewal required",
      tone: "bad",
    });
  }

  return items;
}

function toTimeline(items: EventRow[]): TimelineItem[] {
  return items.map((e) => {
    const icon =
      e.title.toLowerCase().includes("certificate") ? FileText :
      e.title.toLowerCase().includes("expired") ? ShieldAlert :
      e.title.toLowerCase().includes("exam") ? BadgeCheck :
      CalendarClock;

    return {
      id: e.id,
      title: e.title,
      sub: e.sub || "",
      time: e.when,
      tone: e.tone ?? "info",
      icon,
    };
  });
}

export default function MedicalFitnessInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const tone = row ? pillTone(row) : "info";
  const events = useMemo(() => (row ? buildEvents(row) : []), [row]);
  const timeline = useMemo(() => toTimeline(events), [events]);

  const docUrl = String((row as any)?.docUrl || "");

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Medical Fitness Info"
      subtitle={row ? `${String((row as any).empCode || "—")} • ${String((row as any).empName || "—")}` : ""}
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
                  <span className="font-semibold text-foreground">
                    {String((row as any).empCode || "—")} • {String((row as any).empName || "—")}
                  </span>
                  <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pillClass(tone))}>
                    {String((row as any).fitnessStatus || "—").toUpperCase()}
                  </span>
                </div>

                <div className="text-[13px] font-semibold truncate mt-1">
                  {String((row as any).examType || "—")} • Cert: {String((row as any).certificateNo || "—")}
                </div>

                <div className="text-[12px] text-muted-foreground mt-1">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-4 h-4" /> {String((row as any).department || "—")}
                  </span>
                  <span className="mx-2">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-4 h-4" /> {String((row as any).location || "—")}
                  </span>
                </div>

                <div className="text-[12px] text-muted-foreground mt-1">
                  Exam: <span className="text-foreground font-medium">{String((row as any).examDate || "—")}</span>
                  <span className="mx-2">•</span>
                  Valid To: <span className="text-foreground font-medium">{String((row as any).validTo || "—")}</span>
                </div>

                <div className="text-[12px] text-muted-foreground mt-1">
                  Center: <span className="text-foreground font-medium">{String((row as any).medicalCenter || "—")}</span>
                  <span className="mx-2">•</span>
                  Doctor: <span className="text-foreground font-medium">{String((row as any).doctor || "—")}</span>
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
                  View Certificate
                </Button>
              </div>
            </div>
          </div>

          <SmartTimeline
            title="Record Timeline"
            subtitle="Created → Exam → Certificate → Validity/Expiry (dummy timeline now)."
            items={timeline}
          />
        </div>
      )}
    </SmartDrawer>
  );
}
