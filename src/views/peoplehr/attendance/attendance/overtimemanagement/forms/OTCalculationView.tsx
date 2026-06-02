"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Search, FileText } from "lucide-react";
import { BUS, SITES, TEAMS, DUMMY_OT_REQUESTS, computeActualOT, minsToHHMM, RULES } from "./overtime.data";

export const otCalcMeta = {
  title: "OT Calculation View",
  subtitle: "Rules-based OT (actual) vs approved OT. Filter by BU/site/team/date.",
};

export default function OTCalculationView({
  onOpenRow,
  onRequestPdf,
}: {
  onOpenRow?: (row: RowData) => void;
  onRequestPdf?: (rows: RowData[], label: string) => void;
}) {
  const [q, setQ] = useState("");
  const [bu, setBu] = useState("ALL");
  const [site, setSite] = useState("ALL");
  const [team, setTeam] = useState("ALL");

  const teamOptions = useMemo(() => {
    return TEAMS.filter((t) => (bu === "ALL" ? true : t.bu === bu) && (site === "ALL" ? true : t.site === site));
  }, [bu, site]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_OT_REQUESTS.filter((r) => {
      if (bu !== "ALL" && String((r as any).bu || "") !== bu) return false;
      if (site !== "ALL" && String((r as any).site || "") !== site) return false;
      if (team !== "ALL" && String((r as any).team || "") !== team) return false;

      if (!s) return true;
      const hay = [(r as any).requestNo, (r as any).empCode, (r as any).empName, (r as any).date].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(s);
    });
  }, [q, bu, site, team]);

  const label = useMemo(() => {
    const parts = [];
    if (bu !== "ALL") parts.push(bu);
    if (site !== "ALL") parts.push(site);
    if (team !== "ALL") parts.push(team);
    return parts.join(" • ") || "All";
  }, [bu, site, team]);

  const totals = useMemo(() => {
    let actual = 0;
    let approved = 0;
    rows.forEach((r) => {
      actual += computeActualOT(Number((r as any).actualWorkMins || 0));
      approved += Number((r as any).approvedMins || 0);
    });
    return { actual, approved };
  }, [rows]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee/request/date…" className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]" />
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">BU</div>
              <select value={bu} onChange={(e) => { setBu(e.target.value); setTeam("ALL"); }} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                {BUS.map((x) => (<option key={x} value={x}>{x}</option>))}
              </select>
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Site</div>
              <select value={site} onChange={(e) => { setSite(e.target.value); setTeam("ALL"); }} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                {SITES.map((x) => (<option key={x} value={x}>{x}</option>))}
              </select>
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Team</div>
              <select value={team} onChange={(e) => setTeam(e.target.value)} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                {teamOptions.map((t) => (<option key={t.code} value={t.code}>{t.code}</option>))}
              </select>
            </div>
          </div>

          <button
            onClick={() => onRequestPdf?.(rows, label)}
            className="border bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
        </div>

        <div className="text-xs text-muted-foreground flex flex-wrap gap-3 items-center justify-between">
          <div>
            Showing <span className="font-medium text-foreground">{rows.length}</span> rows
          </div>
          <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
            Policy: shift {minsToHHMM(RULES.shiftMinsDefault)} • min {minsToHHMM(RULES.minOtMins)} • round {RULES.roundToMins}m • cap {minsToHHMM(RULES.maxOtMinsPerDay)}
          </div>
          <div>
            Total Actual: <span className="font-medium text-foreground">{minsToHHMM(totals.actual)}</span>
            <span className="mx-2">•</span>
            Total Approved: <span className="font-medium text-foreground">{minsToHHMM(totals.approved)}</span>
          </div>
        </div>
      </div>

      <div className="px-3 py-3">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Employee</th>
                <th className="text-left font-semibold p-2">Date</th>
                <th className="text-left font-semibold p-2">Work</th>
                <th className="text-left font-semibold p-2">Actual OT</th>
                <th className="text-left font-semibold p-2">Approved OT</th>
                <th className="text-left font-semibold p-2">Variance</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r, idx) => {
                const work = Number((r as any).actualWorkMins || 0);
                const actualOt = computeActualOT(work);
                const approved = Number((r as any).approvedMins || 0);
                const variance = approved - actualOt;

                return (
                  <tr
                    key={String((r as any).id)}
                    className="border-b hover:bg-[hsl(var(--accent))]/20 cursor-pointer"
                    onClick={() => onOpenRow?.(r)}
                  >
                    <td className="p-2">{idx + 1}</td>
                    <td className="p-2">
                      <div className="font-semibold text-[12px]">{String((r as any).empName)}</div>
                      <div className="text-[11px] text-muted-foreground">{String((r as any).empCode)} • {String((r as any).team)}</div>
                    </td>
                    <td className="p-2">{String((r as any).date)}</td>
                    <td className="p-2 text-muted-foreground">{minsToHHMM(work)}</td>
                    <td className="p-2">{minsToHHMM(actualOt)}</td>
                    <td className="p-2">{minsToHHMM(approved)}</td>
                    <td className={cn("p-2", variance === 0 ? "text-muted-foreground" : variance > 0 ? "text-green-700 dark:text-green-400" : "text-red-600 dark:text-red-400")}>
                      {variance === 0 ? "0" : `${variance > 0 ? "+" : ""}${minsToHHMM(Math.abs(variance))}`}
                    </td>
                  </tr>
                );
              })}

              {!rows.length ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-xs text-muted-foreground">No data.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
