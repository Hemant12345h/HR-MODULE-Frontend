"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { Search, FileText, Clock3, Fingerprint, MapPin, AlertTriangle, Pencil, ListTree } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

import { BUS, SITES, TEAMS, DUMMY_DAILY, minsToHHMM } from "./dailyAttendance.data";

export const dailyAttendanceMeta = {
  title: "Daily Attendance",
  subtitle: "Daily status + punches. Includes biometric import and geo attendance verification.",
};

function pillTone(s: string) {
  if (s === "Present") return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s === "Absent") return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  if (s === "Late") return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (s === "WFH") return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
  if (s === "On duty") return "border-violet-600 text-violet-700 dark:text-violet-400 bg-violet-500/5";
  if (s === "Half-day") return "border-orange-600 text-orange-700 dark:text-orange-400 bg-orange-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

export default function DailyAttendanceGrid({
  selectedRow,
  onRowAction,
  onRequestPdf,
}: {
  selectedRow?: RowData | null;
  onRowAction: (action: string, row: RowData) => void;
  onRequestPdf?: (rows: RowData[], label: string) => void;
}) {
  const [date, setDate] = useState("2025-12-23");
  const [q, setQ] = useState("");
  const [bu, setBu] = useState("ALL");
  const [site, setSite] = useState("ALL");
  const [team, setTeam] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [source, setSource] = useState<"ALL" | "Biometric" | "Geo" | "Mobile" | "Manual">("ALL");
  const [exceptionsOnly, setExceptionsOnly] = useState(false);

  const teamOptions = useMemo(() => {
    const list = TEAMS.filter((t) => (bu === "ALL" ? true : t.bu === bu) && (site === "ALL" ? true : t.site === site));
    return list;
  }, [bu, site]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_DAILY.filter((r) => {
      if (String((r as any).date || "") !== date) return false;
      if (bu !== "ALL" && String((r as any).bu || "") !== bu) return false;
      if (site !== "ALL" && String((r as any).site || "") !== site) return false;
      if (team !== "ALL" && String((r as any).team || "") !== team) return false;
      if (status !== "ALL" && String((r as any).status || "") !== status) return false;
      if (source !== "ALL" && String((r as any).source || "") !== source) return false;
      if (exceptionsOnly && !((r as any).exceptions || []).length) return false;

      if (!s) return true;
      const hay = [(r as any).empCode, (r as any).empName, (r as any).team, (r as any).shift, (r as any).source, ...((r as any).exceptions || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(s);
    });
  }, [q, bu, site, team, status, source, exceptionsOnly, date]);

  const label = useMemo(() => {
    const parts = [date];
    if (bu !== "ALL") parts.push(bu);
    if (site !== "ALL") parts.push(site);
    if (team !== "ALL") parts.push(team);
    if (status !== "ALL") parts.push(status);
    if (source !== "ALL") parts.push(source);
    if (exceptionsOnly) parts.push("Exceptions");
    return parts.join(" • ");
  }, [date, bu, site, team, status, source, exceptionsOnly]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Date</div>
              <input value={date} onChange={(e) => setDate(e.target.value)} type="date" className="bg-transparent outline-none text-xs" />
            </div>

            <div className="border bg-[hsl(var(--card))] px-2 py-1 flex items-center gap-2 rounded-none">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search employee/team/exception…" className="bg-transparent outline-none text-xs w-[320px] max-w-[70vw]" />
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

            <div className="border bg-[hsl(var(--card))] px-2 py-1 rounded-none">
              <div className="text-[11px] text-muted-foreground mb-1">Source</div>
              <select value={source} onChange={(e) => setSource(e.target.value as any)} className="bg-transparent outline-none text-xs">
                <option value="ALL">All</option>
                <option value="Biometric">Biometric</option>
                <option value="Geo">Geo</option>
                <option value="Mobile">Mobile</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              {(["ALL", "Present", "Absent", "Late", "Half-day", "On duty", "WFH"] as const).map((k) => {
                const on = status === k;
                return (
                  <button
                    key={k}
                    onClick={() => setStatus(k)}
                    className={cn("border px-2 py-[3px] text-[11px] rounded-none", on ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]" : "bg-[hsl(var(--card))]")}
                  >
                    {k === "ALL" ? "All" : k}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setExceptionsOnly((p) => !p)}
              className={cn("border px-2 py-[3px] text-[11px] rounded-none inline-flex items-center gap-2", exceptionsOnly ? "bg-amber-500/10 border-amber-600 text-amber-700 dark:text-amber-400" : "bg-[hsl(var(--card))]")}
            >
              <AlertTriangle className="w-4 h-4" />
              Exceptions only
            </button>
          </div>

          <button
            onClick={() => onRequestPdf?.(filtered, label)}
            className="border bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none inline-flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
        </div>

        <div className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> records
        </div>
      </div>

      <div className="px-3 py-3">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Employee</th>
                <th className="text-left font-semibold p-2">Shift</th>
                <th className="text-left font-semibold p-2">Punch</th>
                <th className="text-left font-semibold p-2">Status</th>
                <th className="text-left font-semibold p-2">Biometric</th>
                <th className="text-left font-semibold p-2">Geo</th>
                <th className="text-left font-semibold p-2 w-[210px]">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((r, idx) => {
                const isSel = selectedRow && (selectedRow as any).id === (r as any).id;

                const st = String((r as any).status || "—");
                const src = String((r as any).source || "—");
                const ex = ((r as any).exceptions || []) as string[];

                const bioOk = !!(r as any).bioImported;
                const geoReq = !!(r as any).geoRequired;
                const geoOk = !!(r as any).geoVerified;

                return (
                  <tr key={String((r as any).id || idx)} className={cn("border-b hover:bg-[hsl(var(--accent))]/20", isSel && "bg-[hsl(var(--accent))]/30")}>
                    <td className="p-2">{idx + 1}</td>

                    <td className="p-2">
                      <div className="font-semibold text-[12px]">
                        {String((r as any).empName || "—")}
                        <span className="text-muted-foreground font-normal"> • {String((r as any).empCode || "—")}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {String((r as any).bu || "—")} • {String((r as any).site || "—")} • Team: {String((r as any).team || "—")}
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="text-[12px]">{String((r as any).shift || "—")}</div>
                      <div className="text-[11px] text-muted-foreground">Source: {src}</div>
                    </td>

                    <td className="p-2">
                      <div className="inline-flex items-center gap-2">
                        <Clock3 className="w-4 h-4 text-muted-foreground" />
                        <span>{String((r as any).inTime || "—")} → {String((r as any).outTime || "—")}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Work: {(r as any).workMins ? minsToHHMM(Number((r as any).workMins)) : "—"}
                      </div>
                    </td>

                    <td className="p-2">
                      <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", pillTone(st))}>
                        {st}
                      </span>
                      {ex.length ? (
                        <div className="mt-1 text-[11px] text-amber-700 dark:text-amber-400 inline-flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          {ex[0]}{ex.length > 1 ? ` +${ex.length - 1}` : ""}
                        </div>
                      ) : null}
                    </td>

                    <td className="p-2">
                      <div className="inline-flex items-center gap-2">
                        <Fingerprint className="w-4 h-4 text-muted-foreground" />
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]", bioOk ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5" : "border-border text-muted-foreground")}>
                          {bioOk ? "Imported" : "—"}
                        </span>
                      </div>
                      {(r as any).bioDevice ? (
                        <div className="text-[11px] text-muted-foreground">{String((r as any).bioDevice)}</div>
                      ) : null}
                    </td>

                    <td className="p-2">
                      <div className="inline-flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className={cn("border px-2 py-[2px] rounded-none text-[11px]",
                          !geoReq ? "border-border text-muted-foreground" : geoOk ? "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5" : "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5"
                        )}>
                          {!geoReq ? "N/A" : geoOk ? "Verified" : "Mismatch"}
                        </span>
                      </div>
                      {(r as any).geoReason ? (
                        <div className="text-[11px] text-muted-foreground">{String((r as any).geoReason)}</div>
                      ) : null}
                    </td>

                    <td className="p-2">
                      <div className="flex items-center gap-1">
                        <IconButton title="Timeline" onClick={() => onRowAction("timeline", r)}>
                          <ListTree className="w-4 h-4" />
                        </IconButton>
                        <IconButton title="Mark / Override" onClick={() => onRowAction("mark", r)}>
                          <Pencil className="w-4 h-4" />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!filtered.length ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-xs text-muted-foreground">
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
