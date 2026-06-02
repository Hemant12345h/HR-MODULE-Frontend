// peoplehr/employees/assets/assetallotment/forms/AssetAllotmentGrid.tsx
"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import {
  Search,
  PackageCheck,
  CalendarClock,
  User,
  Building2,
  FileText,
  SquareArrowOutUpRight,
  RotateCcw,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";

export const assetAllotmentGridMeta = {
  title: "Asset Allotment",
  subtitle: "Issue and return company assets (laptop, ID card, phone, PPE) against employees.",
};

type Props = {
  onRowAction: (action: string, row: RowData) => void;
  selectedRow: RowData | null;
  rows?: RowData[];
};

const DUMMY: RowData[] = [
  {
    id: 1,
    allotmentNo: "AST-ALT-00021",
    status: "active",
    issueDate: "2025-11-10",
    dueDate: "2026-01-10",
    employeeCode: "EMP-00012",
    employeeName: "Aarav Shah",
    businessUnit: "Corporate",
    department: "Finance",
    location: "Ahmedabad",
    assetsCount: 2,
    issuedBy: "IT Helpdesk",
    notes: "Laptop + ID card issued.",
    assets: [
      { sno: 1, assetTag: "LTP-0021", assetName: "Laptop - Dell", category: "Laptop", serialNo: "SN-8Y2K", conditionOnIssue: "Good", issuedOn: "2025-11-10", expectedReturn: "", remarks: "" },
      { sno: 2, assetTag: "IDC-0911", assetName: "ID Card", category: "ID", serialNo: "—", conditionOnIssue: "Good", issuedOn: "2025-11-10", expectedReturn: "", remarks: "" },
    ],
    docs: [{ id: "d1", docType: "Asset Acknowledgement", fileName: "ack.pdf", uploadedOn: "2025-11-10" }],
  },
  {
    id: 2,
    allotmentNo: "AST-ALT-00022",
    status: "returned",
    issueDate: "2025-06-01",
    returnDate: "2025-09-02",
    dueDate: "2025-09-01",
    employeeCode: "EMP-00107",
    employeeName: "Meera Iyer",
    businessUnit: "Operations",
    department: "Safety",
    location: "Mundra",
    assetsCount: 1,
    issuedBy: "Admin",
    notes: "PPE issued and returned.",
    assets: [
      { sno: 1, assetTag: "PPE-1102", assetName: "Safety Helmet", category: "PPE", serialNo: "—", conditionOnIssue: "Good", issuedOn: "2025-06-01", expectedReturn: "2025-09-01", conditionOnReturn: "Good", returnedOn: "2025-09-02", remarks: "" },
    ],
    docs: [],
  },
];

const STATUS = ["ALL", "active", "returned", "lost", "damaged"] as const;

function statusPill(s: string) {
  const x = (s || "").toLowerCase();
  if (x === "active") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (x === "returned") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (x === "lost") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  if (x === "damaged") return "border-red-600 text-red-700 dark:text-red-400 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-transparent";
}

export default function AssetAllotmentGrid({ onRowAction, selectedRow, rows }: Props) {
  const data = rows && rows.length ? rows : DUMMY;

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof STATUS)[number]>("ALL");
  const [bu, setBu] = useState("ALL");

  const bus = useMemo(() => {
    const uniq = Array.from(new Set(data.map((x) => String(x.businessUnit || "ALL"))));
    return ["ALL", ...uniq.filter((x) => x && x !== "ALL")];
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return data.filter((r) => {
      const st = String(r.status || "").toLowerCase();

      if (status !== "ALL" && st !== status) return false;
      if (bu !== "ALL" && String(r.businessUnit || "") !== bu) return false;

      if (!q) return true;

      const hay = [
        r.allotmentNo,
        r.employeeCode,
        r.employeeName,
        r.businessUnit,
        r.department,
        r.location,
        r.issueDate,
        r.dueDate,
        r.returnDate,
        r.issuedBy,
        r.notes,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");

      return hay.includes(q);
    });
  }, [data, search, status, bu]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search allotment, employee, dept…"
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
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none outline-none"
            title="Status"
          >
            {STATUS.map((x) => (
              <option key={x} value={x}>
                {x.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> allotments.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0 bg-[hsl(var(--background))] z-10">
            <tr className="border-b">
              <th className="text-left p-2 w-[60px]">S.No</th>
              <th className="text-left p-2 w-[170px]">Allotment No</th>
              <th className="text-left p-2 min-w-[240px]">Employee</th>
              <th className="text-left p-2 w-[160px]">Business Unit</th>
              <th className="text-left p-2 w-[160px]">Department</th>
              <th className="text-left p-2 w-[130px]">Issue Date</th>
              <th className="text-left p-2 w-[130px]">Due</th>
              <th className="text-left p-2 w-[120px]">Assets</th>
              <th className="text-left p-2 w-[120px]">Status</th>
              <th className="text-right p-2 w-[170px]">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((r, idx) => {
              const active = selectedRow?.id === r.id;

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

                  <td className="p-2">
                    <div className="font-medium">{String(r.allotmentNo || "")}</div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>{String(r.issuedBy || "—")}</span>
                    </div>
                  </td>

                  <td className="p-2">
                    <div className="font-medium">{String(r.employeeName || "")}</div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                      <User className="w-3.5 h-3.5" />
                      <span>{String(r.employeeCode || "—")}</span>
                      <span className="text-muted-foreground">•</span>
                      <Building2 className="w-3.5 h-3.5" />
                      <span className="truncate">{String(r.location || "—")}</span>
                    </div>
                  </td>

                  <td className="p-2">{String(r.businessUnit || "—")}</td>
                  <td className="p-2">{String(r.department || "—")}</td>

                  <td className="p-2">
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="w-4 h-4 text-muted-foreground" />
                      {String(r.issueDate || "—")}
                    </span>
                  </td>

                  <td className="p-2">{String(r.dueDate || "—")}</td>
                  <td className="p-2">{Number(r.assetsCount ?? 0)}</td>

                  <td className="p-2">
                    <span className={cn("border px-2 py-[2px] rounded-none", statusPill(String(r.status || "")))}>
                      {String(r.status || "").toUpperCase()}
                    </span>
                  </td>

                  <td className="p-2">
                    <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      <IconButton title="View details" onClick={() => onRowAction("view", r)}>
                        <FileText className="w-4 h-4" />
                      </IconButton>

                      <IconButton title="Edit" onClick={() => onRowAction("edit", r)}>
                        <SquareArrowOutUpRight className="w-4 h-4" />
                      </IconButton>

                      <IconButton title="Return / Close" onClick={() => onRowAction("return", r)}>
                        <RotateCcw className="w-4 h-4" />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!filtered.length ? (
              <tr>
                <td colSpan={10} className="p-6 text-center text-xs text-muted-foreground">
                  No allotments found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

(AssetAllotmentGrid as any).formMeta = assetAllotmentGridMeta;
