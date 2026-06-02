// peoplehr/employees/employees/inactiveemployees/forms/InactiveEmployeeExitDetails.tsx
"use client";

import React, { useEffect, useMemo } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileClock, ShieldCheck, AlertTriangle } from "lucide-react";

export const formMeta = {
  title: "Inactive Employee",
  subtitle: "Exit details, settlement, handover, and document audit view.",
};

type Props = {
  row?: RowData | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function kvRow(label: string, value: any) {
  return (
    <tr>
      <td className="border p-2 w-[240px] bg-[hsl(var(--card))] font-medium">{label}</td>
      <td className="border p-2">{value || "—"}</td>
    </tr>
  );
}

export default function InactiveEmployeeExitDetails({ row, onClose, onTitleChange }: Props) {
  useEffect(() => {
    if (!onTitleChange) return;
    const name = String(row?.fullName || "Employee");
    const code = String(row?.empCode || "");
    onTitleChange(`Exit Details – ${name}${code ? ` (${code})` : ""}`, formMeta.subtitle);
  }, [row, onTitleChange]);

  const checklist = useMemo(() => {
    // dummy; later bind to API
    return [
      { sno: 1, item: "Access card returned", owner: "Admin", status: "Pending", remarks: "" },
      { sno: 2, item: "Laptop / assets returned", owner: "IT", status: "Done", remarks: "Laptop SN: 23A-77" },
      { sno: 3, item: "Email disabled", owner: "IT", status: "Done", remarks: "" },
      { sno: 4, item: "Project handover", owner: "Manager", status: "Pending", remarks: "" },
      { sno: 5, item: "Final settlement approval", owner: "Finance", status: "In Progress", remarks: "" },
    ];
  }, []);

  const docs = useMemo(() => {
    return [
      { sno: 1, doc: "Resignation / Termination Letter", status: "Submitted", remarks: "" },
      { sno: 2, doc: "Relieving Letter", status: String(row?.relievingLetter || "Pending"), remarks: "" },
      { sno: 3, doc: "NOC (IT/Admin/Finance)", status: "Pending", remarks: "" },
      { sno: 4, doc: "Final Settlement Sheet", status: String(row?.ffsStatus || "Pending"), remarks: "" },
    ];
  }, [row]);

  const settlement = String(row?.settlementStatus || "—");
  const risk = settlement.toLowerCase().includes("hold") || String(row?.exitReason || "").toLowerCase() === "absconded";

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-3 md:p-4 rounded-none flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {String(row?.fullName || "—")}{" "}
                <span className="text-xs text-muted-foreground">{String(row?.empCode || "")}</span>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                <FileClock className="w-4 h-4" />
                <span>
                  Last Working: <span className="text-foreground font-medium">{String(row?.lastWorkingDate || "—")}</span>
                </span>
                <span className="text-muted-foreground">•</span>
                <span>
                  Reason: <span className="text-foreground font-medium">{String(row?.exitReason || "—")}</span>
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => onClose?.()}>
                Back
              </Button>
            </div>
          </div>

          <div className={cn("border p-3 rounded-none text-xs flex items-start gap-2", risk ? "border-red-600 bg-red-500/5" : "border-green-600 bg-green-500/5")}>
            {risk ? <AlertTriangle className="w-4 h-4 text-red-600 mt-[1px]" /> : <ShieldCheck className="w-4 h-4 text-green-600 mt-[1px]" />}
            <div className="min-w-0">
              <div className="font-medium">
                Settlement: <span className="font-semibold">{settlement}</span>
              </div>
              <div className="text-muted-foreground text-[11px]">
                This is an audit view. Any changes should be captured through exit/settlement workflow (later module).
              </div>
            </div>
          </div>

          <Section title="1. Employee Snapshot" />
          <table className="w-full border-collapse text-xs">
            <tbody>
              {kvRow("Business Unit", String(row?.businessUnit || "—"))}
              {kvRow("Department", String(row?.department || "—"))}
              {kvRow("Designation", String(row?.designation || "—"))}
              {kvRow("Location", String(row?.location || "—"))}
              {kvRow("Exit Type", String(row?.exitType || "—"))}
              {kvRow("Notes", String(row?.notes || "—"))}
            </tbody>
          </table>

          <Section title="2. Exit / Handover Checklist" />
          <SimpleGridTable
            headers={["S.No", "Item", "Owner", "Status", "Remarks"]}
            rows={checklist.map((x) => [x.sno, x.item, x.owner, x.status, x.remarks || ""])}
          />

          <Section title="3. Documents" />
          <SimpleGridTable
            headers={["S.No", "Document", "Status", "Remarks"]}
            rows={docs.map((x) => [x.sno, x.doc, x.status, x.remarks || ""])}
          />
        </div>
      </div>
    </div>
  );
}

function Section({ title }: { title: string }) {
  return (
    <div className="mt-2">
      <div className="text-xs font-semibold border-l-4 border-[hsl(var(--primary))] bg-[hsl(var(--background))] px-3 py-2">
        {title}
      </div>
    </div>
  );
}

function SimpleGridTable({ headers, rows }: { headers: string[]; rows: any[][] }) {
  return (
    <div className="border rounded-none overflow-auto">
      <table className="w-full border-collapse text-xs min-w-[720px]">
        <thead>
          <tr className="bg-[hsl(var(--background))] border-b">
            {headers.map((h) => (
              <th key={h} className="text-left p-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={idx} className="border-b">
              {r.map((c, j) => (
                <td key={j} className="p-2">
                  {String(c ?? "")}
                </td>
              ))}
            </tr>
          ))}
          {!rows.length ? (
            <tr>
              <td colSpan={headers.length} className="p-4 text-center text-muted-foreground">
                No data.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

(InactiveEmployeeExitDetails as any).formMeta = formMeta;
