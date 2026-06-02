"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { FileDown, FileText } from "lucide-react";
import { toast } from "react-toastify";
import { BUS, SITES, TEAMS, DUMMY_OT_REQUESTS, computeActualOT, minsToHHMM } from "./overtime.data";

export const otSummaryMeta = {
  title: "OT Summary",
  subtitle: "Summarize OT by employee/team/date range. Export for payroll.",
};

type SumRow = {
  empCode: string;
  empName: string;
  team: string;
  actualOt: number;
  approvedOt: number;
  pendingCount: number;
};

export default function OTSummaryExport({
  onRequestPdf,
}: {
  onRequestPdf?: (rows: RowData[], label: string) => void;
}) {
  const [bu, setBu] = useState("ALL");
  const [site, setSite] = useState("ALL");
  const [team, setTeam] = useState("ALL");

  const teamOptions = useMemo(() => {
    return TEAMS.filter((t) => (bu === "ALL" ? true : t.bu === bu) && (site === "ALL" ? true : t.site === site));
  }, [bu, site]);

  const baseRows = useMemo(() => {
    return DUMMY_OT_REQUESTS.filter((r) => {
      if (bu !== "ALL" && String((r as any).bu || "") !== bu) return false;
      if (site !== "ALL" && String((r as any).site || "") !== site) return false;
      if (team !== "ALL" && String((r as any).team || "") !== team) return false;
      return true;
    });
  }, [bu, site, team]);

  const summary = useMemo(() => {
    const map = new Map<string, SumRow>();

    baseRows.forEach((r) => {
      const key = String((r as any).empCode || "");
      const st = String((r as any).status || "");
      const work = Number((r as any).actualWorkMins || 0);

      const actual = computeActualOT(work);
      const approved = Number((r as any).approvedMins || 0);

      if (!map.has(key)) {
        map.set(key, {
          empCode: String((r as any).empCode || ""),
          empName: String((r as any).empName || ""),
          team: String((r as any).team || ""),
          actualOt: 0,
          approvedOt: 0,
          pendingCount: 0,
        });
      }

      const x = map.get(key)!;
      x.actualOt += actual;
      x.approvedOt += approved;
      if (st === "pending") x.pendingCount += 1;
    });

    return Array.from(map.values()).sort((a, b) => a.empCode.localeCompare(b.empCode));
  }, [baseRows]);

  const label = useMemo(() => {
    const parts = [];
    if (bu !== "ALL") parts.push(bu);
    if (site !== "ALL") parts.push(site);
    if (team !== "ALL") parts.push(team);
    return parts.join(" • ") || "All";
  }, [bu, site, team]);

  const exportCsv = () => {
    toast.info("Export CSV (dummy). Hook your API or client-side CSV builder.");
  };

  return (
    <div className="w-full h-full p-3 md:p-4">
      <div className="max-w-6xl mx-auto flex flex-col gap-3">
        <div className="border bg-[hsl(var(--card))] p-3 rounded-none flex flex-wrap gap-2 items-end justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">BU</div>
              <select value={bu} onChange={(e) => { setBu(e.target.value); setTeam("ALL"); }} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                {BUS.map((x) => (<option key={x} value={x}>{x}</option>))}
              </select>
            </div>

            <div className="border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Site</div>
              <select value={site} onChange={(e) => { setSite(e.target.value); setTeam("ALL"); }} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                {SITES.map((x) => (<option key={x} value={x}>{x}</option>))}
              </select>
            </div>

            <div className="border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Team</div>
              <select value={team} onChange={(e) => setTeam(e.target.value)} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                {teamOptions.map((t) => (<option key={t.code} value={t.code}>{t.code}</option>))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => onRequestPdf?.(baseRows, label)} className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2">
              <FileText className="w-4 h-4" />
              PDF
            </button>
            <button onClick={exportCsv} className="border bg-[hsl(var(--background))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2">
              <FileDown className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        <div className="border bg-[hsl(var(--card))] rounded-none overflow-hidden">
          <div className="px-3 py-2 border-b text-[12px] font-semibold">
            Summary ({label}) • {summary.length} employees
          </div>

          <div className="p-3">
            <table className="w-full text-xs border">
              <thead className="bg-[hsl(var(--background))]">
                <tr className="border-b">
                  <th className="text-left font-semibold p-2">Employee</th>
                  <th className="text-left font-semibold p-2">Team</th>
                  <th className="text-left font-semibold p-2">Actual OT</th>
                  <th className="text-left font-semibold p-2">Approved OT</th>
                  <th className="text-left font-semibold p-2">Pending</th>
                </tr>
              </thead>

              <tbody>
                {summary.map((x) => (
                  <tr key={x.empCode} className="border-b">
                    <td className="p-2">
                      <div className="font-semibold text-[12px]">{x.empName}</div>
                      <div className="text-[11px] text-muted-foreground">{x.empCode}</div>
                    </td>
                    <td className="p-2 text-muted-foreground">{x.team}</td>
                    <td className="p-2">{minsToHHMM(x.actualOt)}</td>
                    <td className="p-2">{minsToHHMM(x.approvedOt)}</td>
                    <td className={cn("p-2", x.pendingCount ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")}>
                      {x.pendingCount}
                    </td>
                  </tr>
                ))}

                {!summary.length ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-xs text-muted-foreground">No summary.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>

            <div className="mt-3 text-[11px] text-muted-foreground">
              ✅ Payroll hook: export approved OT to payroll period table (empCode, date, approvedMins, multiplier if any).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
