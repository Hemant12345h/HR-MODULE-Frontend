"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Search, BadgeCheck, FileClock, Info } from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

export const rosterPublishHistoryMeta = {
  title: "Publish Roster + Version/History",
  subtitle: "Track versions, publish events and change notes per roster.",
};

const DUMMY: RowData[] = [
  {
    id: "H-001",
    rosterCode: "ROST-OPS-DEC-01",
    version: 1,
    action: "created",
    by: "Supervisor",
    at: "2025-12-01 09:10",
    note: "Initial build",
  },
  {
    id: "H-002",
    rosterCode: "ROST-OPS-DEC-01",
    version: 2,
    action: "updated",
    by: "Supervisor",
    at: "2025-12-02 18:20",
    note: "Added night shifts",
  },
  {
    id: "H-003",
    rosterCode: "ROST-OPS-DEC-01",
    version: 3,
    action: "published",
    by: "HR",
    at: "2025-12-03 10:05",
    note: "Published to team",
  },
  {
    id: "H-004",
    rosterCode: "ROST-CORP-DEC-02",
    version: 1,
    action: "published",
    by: "HR",
    at: "2025-11-30 18:05",
    note: "Published",
  },
];

function pillTone(action: string) {
  if (action === "published")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (action === "updated")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

export default function RosterPublishHistory({
  onRowAction,
}: {
  onRowAction?: (action: string, row: RowData | null) => void;
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DUMMY.filter((r) => {
      if (!q) return true;
      const hay = [
        (r as any).rosterCode,
        (r as any).action,
        (r as any).by,
        (r as any).note,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [search]);

  const republish = (row: RowData) => {
    showConfirmToast({
      title: "Republish roster?",
      message: `Republish ${(row as any).rosterCode} (v${(row as any).version})?`,
      yesLabel: "Republish",
      noLabel: "Cancel",
      onYes: async () => {
        toast.success("Republished (dummy).");
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roster/history…"
            className="bg-transparent outline-none text-xs w-[360px] max-w-[70vw]"
          />
        </div>

        <div className="text-xs text-muted-foreground inline-flex items-center gap-2">
          <FileClock className="w-4 h-4" />
          Version log (dummy)
        </div>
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
                <th className="text-left font-semibold p-2">Roster</th>
                <th className="text-left font-semibold p-2">Action</th>
                <th className="text-left font-semibold p-2">By / At</th>
                <th className="text-left font-semibold p-2">Note</th>
                <th className="text-left font-semibold p-2 w-[140px]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((r, idx) => {
                const act = String((r as any).action || "");
                return (
                  <tr
                    key={String((r as any).id || idx)}
                    className="border-b hover:bg-[hsl(var(--accent))]/20"
                  >
                    <td className="p-2">{idx + 1}</td>
                    <td className="p-2">
                      <div className="font-semibold text-[12px]">
                        {String((r as any).rosterCode || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        v{String((r as any).version || "—")}
                      </div>
                    </td>
                    <td className="p-2">
                      <span
                        className={cn(
                          "border px-2 py-[2px] rounded-none text-[11px]",
                          pillTone(act),
                        )}
                      >
                        {act.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-2">
                      <div className="text-[12px]">
                        {String((r as any).by || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {String((r as any).at || "—")}
                      </div>
                    </td>
                    <td className="p-2 text-muted-foreground">
                      {String((r as any).note || "—")}
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-1">
                        <IconButton
                          title="Info"
                          onClick={() => onRowAction?.("info", r)}
                        >
                          <Info className="w-4 h-4" />
                        </IconButton>
                        <IconButton
                          title="Republish"
                          onClick={() => republish(r)}
                        >
                          <BadgeCheck className="w-4 h-4" />
                        </IconButton>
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

(RosterPublishHistory as any).gridMeta = rosterPublishHistoryMeta;
