// peoplehr/employees/employees/inactiveemployees/forms/InactiveEmployeesGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import {
  Search,
  FileClock,
  RefreshCcw,
  Building2,
  Briefcase,
  CalendarClock,
  Info,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import InactiveEmployeeQuickPeek from "./InactiveEmployeeQuickPeek";

export const inactiveEmployeesGridMeta = {
  title: "Inactive Employees",
  subtitle: "Exited / relieved employees for audit, settlement tracking, and rehire.",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    empCode: "EMP-00012",
    fullName: "Aarav Shah",
    businessUnit: "Corporate",
    department: "Finance",
    designation: "Accounts Executive",
    location: "Ahmedabad",
    status: "inactive",
    lastWorkingDate: "2025-10-15",
    exitReason: "Resigned",
    exitType: "Voluntary",
    settlementStatus: "In Progress",
    ffsStatus: "Pending",
    rehireEligible: "yes",
    relievingLetter: "Submitted",
    notes: "Handover pending for one vendor reconciliation.",
  },
  {
    id: 2,
    empCode: "EMP-00107",
    fullName: "Meera Iyer",
    businessUnit: "Operations",
    department: "Safety",
    designation: "Safety Officer",
    location: "Mundra",
    status: "inactive",
    lastWorkingDate: "2025-08-02",
    exitReason: "Terminated",
    exitType: "Involuntary",
    settlementStatus: "Hold",
    ffsStatus: "On Hold",
    rehireEligible: "no",
    relievingLetter: "Rejected",
    notes: "Access card not returned.",
  },
  {
    id: 3,
    empCode: "EMP-00044",
    fullName: "Rohit Verma",
    businessUnit: "Manufacturing",
    department: "Production",
    designation: "Supervisor",
    location: "Surat",
    status: "inactive",
    lastWorkingDate: "2025-06-30",
    exitReason: "Absconded",
    exitType: "Involuntary",
    settlementStatus: "Closed",
    ffsStatus: "Closed",
    rehireEligible: "no",
    relievingLetter: "NA",
    notes: "Case closed after 45 days. Documents archived.",
  },
];

const REASONS = ["ALL", "Resigned", "Terminated", "Absconded", "Retired", "Contract End"];
const SETTLEMENT = ["ALL", "In Progress", "Hold", "Closed"];

function pillClass(settlement: string) {
  const s = settlement.toLowerCase();
  if (s.includes("closed")) return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s.includes("hold")) return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
}

export default function InactiveEmployeesGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [reason, setReason] = useState<string>("ALL");
  const [settlement, setSettlement] = useState<string>("ALL");
  const [bu, setBu] = useState<string>("ALL");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  // Quick Peek drawer
  const [peekOpen, setPeekOpen] = useState(false);
  const [peekRow, setPeekRow] = useState<RowData | null>(null);

  const bus = useMemo(() => {
    const uniq = Array.from(new Set(data.map((x) => String(x.businessUnit || "ALL"))));
    return ["ALL", ...uniq.filter((x) => x && x !== "ALL")];
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      if (reason !== "ALL" && String(r.exitReason || "") !== reason) return false;
      if (settlement !== "ALL" && String(r.settlementStatus || "") !== settlement) return false;
      if (bu !== "ALL" && String(r.businessUnit || "") !== bu) return false;

      const lwd = String(r.lastWorkingDate || "");
      if (from && lwd && lwd < from) return false;
      if (to && lwd && lwd > to) return false;

      if (!q) return true;

      const hay = [
        r.empCode,
        r.fullName,
        r.businessUnit,
        r.department,
        r.designation,
        r.location,
        r.exitReason,
        r.exitType,
        r.settlementStatus,
        r.lastWorkingDate,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, reason, settlement, bu, from, to]);

  const openPeek = (r: RowData) => {
    onRowAction("select", r); // just select row in parent (no navigation)
    setPeekRow(r);
    setPeekOpen(true);
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search emp code, name, dept, reason…"
              className="bg-transparent outline-none text-xs w-[360px] max-w-[72vw]"
            />
          </div>

          <select
            value={bu}
            onChange={(e) => setBu(e.target.value)}
            className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none"
            title="Business Unit"
          >
            {bus.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>

          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none"
            title="Exit Reason"
          >
            {REASONS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>

          <select
            value={settlement}
            onChange={(e) => setSettlement(e.target.value)}
            className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none"
            title="Settlement Status"
          >
            {SETTLEMENT.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <input
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="From (YYYY-MM-DD)"
              className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none w-[160px]"
            />
            <input
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="To (YYYY-MM-DD)"
              className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none w-[160px]"
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> employees.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0 bg-[hsl(var(--background))] z-10">
            <tr className="border-b">
              <th className="text-left p-2 w-[60px]">S.No</th>
              <th className="text-left p-2 w-[140px]">Emp Code</th>
              <th className="text-left p-2 min-w-[220px]">Name</th>
              <th className="text-left p-2 w-[160px]">Business Unit</th>
              <th className="text-left p-2 w-[160px]">Department</th>
              <th className="text-left p-2 w-[160px]">Designation</th>
              <th className="text-left p-2 w-[140px]">Last Working</th>
              <th className="text-left p-2 w-[140px]">Reason</th>
              <th className="text-left p-2 w-[140px]">Settlement</th>
              <th className="text-left p-2 w-[120px]">Rehire</th>
              <th className="text-right p-2 w-[160px]">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((r, idx) => {
              const active = selectedRow?.id === r.id;
              const rehire = String(r.rehireEligible || "no").toLowerCase() === "yes";

              return (
                <tr
                  key={String(r.id)}
                  className={cn(
                    "border-b cursor-pointer",
                    active ? "bg-[hsl(var(--card))]" : "hover:bg-[hsl(var(--card))]"
                  )}
                  onClick={() => onRowAction("view", r)}
                >
                  <td className="p-2">{idx + 1}</td>
                  <td className="p-2 font-medium">{String(r.empCode || "")}</td>
                  <td className="p-2">
                    <div className="font-medium">{String(r.fullName || "")}</div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5" />
                      <span className="truncate">{String(r.location || "—")}</span>
                      <span className="text-muted-foreground">•</span>
                      <Briefcase className="w-3.5 h-3.5" />
                      <span className="truncate">{String(r.exitType || "—")}</span>
                    </div>
                  </td>
                  <td className="p-2">{String(r.businessUnit || "—")}</td>
                  <td className="p-2">{String(r.department || "—")}</td>
                  <td className="p-2">{String(r.designation || "—")}</td>
                  <td className="p-2">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="w-4 h-4 text-muted-foreground" />
                      {String(r.lastWorkingDate || "—")}
                    </span>
                  </td>
                  <td className="p-2">{String(r.exitReason || "—")}</td>
                  <td className="p-2">
                    <span className={cn("border px-2 py-[2px] rounded-none", pillClass(String(r.settlementStatus || "")))}>
                      {String(r.settlementStatus || "—")}
                    </span>
                  </td>
                  <td className="p-2">
                    <span
                      className={cn(
                        "border px-2 py-[2px] rounded-none",
                        rehire ? "border-green-600 text-green-700 bg-green-500/5" : "border-red-600 text-red-700 bg-red-500/5"
                      )}
                    >
                      {rehire ? "Eligible" : "No"}
                    </span>
                  </td>
                  <td className="p-2">
                    <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <IconButton title="Exit details" onClick={() => onRowAction("view", r)}>
                        <FileClock className="w-4 h-4" />
                      </IconButton>

                      <IconButton
                        title={rehire ? "Rehire" : "Rehire not allowed"}
                        onClick={() => rehire && onRowAction("rehire", r)}
                      >
                        <RefreshCcw className={cn("w-4 h-4", !rehire && "opacity-40")} />
                      </IconButton>

                      {/* ✅ Info => Quick Peek */}
                      <IconButton title="Quick peek" onClick={() => openPeek(r)}>
                        <Info className="w-4 h-4" />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!filtered.length ? (
              <tr>
                <td colSpan={11} className="p-6 text-center text-xs text-muted-foreground">
                  No inactive employees found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* ✅ Drawer */}
      <InactiveEmployeeQuickPeek
        open={peekOpen}
        onOpenChange={(o) => setPeekOpen(o)}
        row={peekRow}
        onViewDetails={(r) => {
          setPeekOpen(false);
          onRowAction("view", r);
        }}
        onRehire={(r) => {
          setPeekOpen(false);
          onRowAction("rehire", r);
        }}
      />
    </div>
  );
}

(InactiveEmployeesGrid as any).formMeta = inactiveEmployeesGridMeta;
