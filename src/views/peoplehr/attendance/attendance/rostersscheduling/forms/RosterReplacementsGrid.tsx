"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import {
  Search,
  SquarePlus,
  Pencil,
  Copy,
  Info,
  BadgeCheck,
  BadgeX,
  ArrowRightLeft,
} from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

export const rosterReplacementsMeta = {
  title: "Replacements / Coverage",
  subtitle:
    "Temporary swap/coverage for a date range with approvals and audit trail.",
};

const DUMMY: RowData[] = [
  {
    id: "REP-001",
    fromEmp: "E1002",
    toEmp: "E1004",
    fromDate: "2025-12-05",
    toDate: "2025-12-07",
    reason: "Sick leave coverage",
    status: "pending",
    requestedBy: "E1002",
    requestedAt: "2025-12-04 10:12",
  },
  {
    id: "REP-002",
    fromEmp: "E1003",
    toEmp: "E1001",
    fromDate: "2025-12-10",
    toDate: "2025-12-10",
    reason: "Meeting coverage",
    status: "approved",
    approvedBy: "Supervisor",
    requestedAt: "2025-12-09 17:40",
  },
];

function pillTone(s: string) {
  if (s === "approved")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s === "pending")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (s === "rejected")
    return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

export default function RosterReplacementsGrid({
  onRowAction,
  selectedRow,
}: {
  onRowAction: (action: string, row: RowData | null) => void;
  selectedRow?: RowData | null;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<
    "ALL" | "pending" | "approved" | "rejected"
  >("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DUMMY.filter((r) => {
      if (status !== "ALL" && String((r as any).status || "") !== status)
        return false;
      if (!q) return true;
      const hay = [
        (r as any).id,
        (r as any).fromEmp,
        (r as any).toEmp,
        (r as any).reason,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [search, status]);

  const approve = (row: RowData) => {
    showConfirmToast({
      title: "Approve replacement?",
      message: `Approve ${(row as any).id}?`,
      yesLabel: "Approve",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success("Replacement approved (dummy).");
      },
    });
  };

  const reject = (row: RowData) => {
    showConfirmToast({
      title: "Reject replacement?",
      message: `Reject ${(row as any).id}?`,
      yesLabel: "Reject",
      noLabel: "Cancel",
      onYes: async () => {
        toast.error("Replacement rejected (dummy).");
      },
    });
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
              placeholder="Search id/employee/reason…"
              className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]"
            />
          </div>

          <div className="flex items-center gap-1">
            {(["ALL", "pending", "approved", "rejected"] as const).map((k) => {
              const on = status === k;
              return (
                <button
                  key={k}
                  onClick={() => setStatus(k)}
                  className={cn(
                    "border px-2 py-[3px] text-[11px] rounded-none",
                    on
                      ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]"
                      : "bg-[hsl(var(--card))]",
                  )}
                >
                  {k === "ALL" ? "All" : k[0].toUpperCase() + k.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => onRowAction("new", null)}
          className="border bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2"
        >
          <SquarePlus className="w-4 h-4" />
          New replacement
        </button>
      </div>

      <div className="px-3 py-2">
        <p className="text-xs text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          records
        </p>
      </div>

      <div className="px-3 pb-4">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Replacement</th>
                <th className="text-left font-semibold p-2">Period</th>
                <th className="text-left font-semibold p-2">Reason</th>
                <th className="text-left font-semibold p-2">Status</th>
                <th className="text-left font-semibold p-2 w-[260px]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((r, idx) => {
                const isSel =
                  selectedRow && (selectedRow as any).id === (r as any).id;
                const st = String((r as any).status || "pending");
                return (
                  <tr
                    key={String((r as any).id || idx)}
                    className={cn(
                      "border-b hover:bg-[hsl(var(--accent))]/20",
                      isSel && "bg-[hsl(var(--accent))]/30",
                    )}
                    onClick={() => onRowAction("info", r)}
                  >
                    <td className="p-2">{idx + 1}</td>

                    <td className="p-2">
                      <div className="font-semibold text-[12px] inline-flex items-center gap-2">
                        <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
                        {String((r as any).id || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {String((r as any).fromEmp || "—")} →{" "}
                        {String((r as any).toEmp || "—")}
                      </div>
                    </td>

                    <td className="p-2">
                      {String((r as any).fromDate || "—")} →{" "}
                      {String((r as any).toDate || "—")}
                    </td>

                    <td className="p-2 text-muted-foreground">
                      {String((r as any).reason || "—")}
                    </td>

                    <td className="p-2">
                      <span
                        className={cn(
                          "border px-2 py-[2px] rounded-none text-[11px]",
                          pillTone(st),
                        )}
                      >
                        {st.toUpperCase()}
                      </span>
                    </td>

                    <td className="p-2" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <IconButton
                          title="Info"
                          onClick={() => onRowAction("info", r)}
                        >
                          <Info className="w-4 h-4" />
                        </IconButton>

                        <IconButton
                          title="Edit"
                          onClick={() => onRowAction("edit", r)}
                        >
                          <Pencil className="w-4 h-4" />
                        </IconButton>

                        <IconButton
                          title="Clone"
                          onClick={() => onRowAction("clone", r)}
                        >
                          <Copy className="w-4 h-4" />
                        </IconButton>

                        {st === "pending" ? (
                          <>
                            <IconButton
                              title="Approve"
                              onClick={() => approve(r)}
                            >
                              <BadgeCheck className="w-4 h-4" />
                            </IconButton>
                            <IconButton
                              title="Reject"
                              onClick={() => reject(r)}
                            >
                              <BadgeX className="w-4 h-4" />
                            </IconButton>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!filtered.length ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-6 text-center text-xs text-muted-foreground"
                  >
                    No records.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

(RosterReplacementsGrid as any).gridMeta = rosterReplacementsMeta;
