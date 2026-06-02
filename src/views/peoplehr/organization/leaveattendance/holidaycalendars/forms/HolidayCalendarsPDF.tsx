// peoplehr/organization/leaveattendance/holidaycalendars/HolidayCalendarsPDF.tsx
"use client";

import type { RowData } from "@/compos/DataTablePro/types";
import { FileText, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface HolidayCalendarsPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

export default function HolidayCalendarsPDF({ row }: HolidayCalendarsPdfProps) {
  const code = (row?.calendarCode as string) || "—";
  const name = (row?.calendarName as string) || "Holiday Calendar";
  const loc = (row?.location as string) || "—";
  const year = (row?.year as number) || "";

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-6 rounded-none">
          <div className="flex items-start justify-between gap-3 border-b pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <div className="flex flex-col">
                <div className="text-sm font-semibold">
                  Holiday Calendar PDF (Dummy) — {code} / {name}
                </div>
                <div className="text-xs text-muted-foreground">
                  Location: {loc} {year ? `• Year: ${year}` : ""}
                </div>
              </div>
            </div>

            <span className={cn("border px-2 py-1 text-xs text-muted-foreground rounded-none")}>
              Preview
            </span>
          </div>

          <div className="mt-4 text-xs text-muted-foreground flex items-start gap-2">
            <Info className="w-4 h-4 mt-[2px]" />
            <div className="space-y-2">
              <p>This is a placeholder. Replace with your PDF renderer / printable layout.</p>
              <p>Next upgrade: show the holiday list (date, name, type) and mapped units summary.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(HolidayCalendarsPDF as any).formMeta = {
  title: "Holiday Calendar PDF",
  subtitle: "Print or download holidays for audit and payroll reference.",
};
