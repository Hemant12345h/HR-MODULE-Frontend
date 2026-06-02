// peoplehr/employees/safety/compliancedeclarations/forms/DeclarationInfoDrawer.tsx
"use client";

import React, { useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartAccordion, { type SmartAccordionItem } from "@/compos/other/SmartAccordion";
import { Button } from "@/components/ui/button";
import { FileText, ShieldCheck, ShieldAlert, UserRound, CalendarClock, Building2, MapPin } from "lucide-react";

function pillClass(status: string) {
  const s = String(status || "").toUpperCase();
  if (s === "ACTIVE") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s === "EXPIRED") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (s === "REVOKED") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

export default function DeclarationInfoDrawer({
  open,
  onOpenChange,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: RowData | null;
}) {
  const items: SmartAccordionItem[] = useMemo(() => {
    if (!row) return [];

    const code = String((row as any).declCode || "—");
    const policy = String((row as any).policyName || "—");
    const type = String((row as any).declType || "—");
    const st = String((row as any).status || "—");
    const emp = String((row as any).employeeName || "—");
    const empCode = String((row as any).employeeCode || "—");
    const bu = String((row as any).businessUnit || "—");
    const dept = String((row as any).department || "—");
    const loc = String((row as any).location || "—");
    const issued = String((row as any).issuedDate || "—");
    const accepted = String((row as any).acceptedDate || "—");
    const vf = String((row as any).validFrom || "—");
    const vt = String((row as any).validTo || "—");
    const signed = String((row as any).signed || "no");
    const method = String((row as any).signMethod || "—");
    const notes = String((row as any).notes || (row as any).remarks || "");
    const att = String((row as any).attachmentUrl || "");

    return [
      {
        id: "summary",
        header: <div className="text-[12px] font-semibold">Summary</div>,
        content: (
          <div className="space-y-2 text-[12px]">
            <div className="flex items-center gap-2 flex-wrap text-muted-foreground">
              <span className="font-semibold text-foreground">{code}</span>
              <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pillClass(st))}>
                {st}
              </span>
              <span className="border px-2 py-[2px] rounded-none text-[11px]">{type}</span>
              <span className="border px-2 py-[2px] rounded-none text-[11px]">
                Signed: {signed.toLowerCase() === "yes" ? "Yes" : "No"} • {method}
              </span>
            </div>
            <div className="text-[13px] font-semibold">{policy}</div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <UserRound className="w-4 h-4" />
              <span>
                {emp} <span className="text-muted-foreground">({empCode})</span>
              </span>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="w-4 h-4" />
              <span>
                {bu} • {dept}
              </span>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{loc}</span>
            </div>
          </div>
        ),
      },
      {
        id: "dates",
        header: <div className="text-[12px] font-semibold">Dates</div>,
        content: (
          <div className="grid grid-cols-12 gap-3 text-[12px]">
            <div className="col-span-12 md:col-span-6 border p-2 rounded-none bg-[hsl(var(--background))]">
              <div className="text-muted-foreground flex items-center gap-2">
                <CalendarClock className="w-4 h-4" /> Issued / Accepted
              </div>
              <div className="mt-1">
                Issued: <span className="font-medium text-foreground">{issued}</span>
                <span className="mx-2 text-muted-foreground">•</span>
                Accepted: <span className="font-medium text-foreground">{accepted}</span>
              </div>
            </div>

            <div className="col-span-12 md:col-span-6 border p-2 rounded-none bg-[hsl(var(--background))]">
              <div className="text-muted-foreground flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Validity
              </div>
              <div className="mt-1">
                From: <span className="font-medium text-foreground">{vf}</span>
                <span className="mx-2 text-muted-foreground">→</span>
                To: <span className="font-medium text-foreground">{vt}</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "attachment",
        header: <div className="text-[12px] font-semibold">Attachment</div>,
        content: (
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <div className="text-muted-foreground truncate">
              {att ? att : "No attachment"}
            </div>
            <Button
              type="button"
              variant="outline"
              className="rounded-none h-8 text-[12px]"
              disabled={!att}
              onClick={() => att && window.open(att, "_blank", "noopener,noreferrer")}
            >
              <FileText className="w-4 h-4 mr-2" />
              Open
            </Button>
          </div>
        ),
      },
      {
        id: "remarks",
        header: <div className="text-[12px] font-semibold">Remarks</div>,
        content: <div className="text-[12px] text-muted-foreground">{notes || "—"}</div>,
      },
    ];
  }, [row]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Declaration Info"
      subtitle={row ? `${String((row as any).declCode || "—")} • ${String((row as any).policyName || "—")}` : ""}
      width={980}
    >
      {!row ? (
        <div className="text-[12px] text-muted-foreground">No record selected.</div>
      ) : (
        <SmartAccordion items={items} mode="multiple" defaultOpenIds={["summary", "dates"]} />
      )}
    </SmartDrawer>
  );
}
