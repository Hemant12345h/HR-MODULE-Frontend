"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { SquarePlus, Pencil, Copy, FileText, Info } from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { toast } from "react-toastify";
import { showConfirmToast } from "@/compos/other/ConfirmToast";

import SearchInput from "@/compos/other/SearchInput";
import ResponsiveBarOverlay from "@/compos/other/ResponsiveBarOverlay";
import StatusChips from "@/compos/other/StatusChips";

import SmartSelect, { type SmartSelectValue } from "@/compos/other/SmartSelect";
import { Button } from "@/components/ui/button";
import { withAll, withAllFrom } from "@/compos/other/selectOptions";

import {
  BUS,
  SITES,
  TEAMS,
  DUMMY_OT_REQUESTS,
  minsToHHMM,
  computeActualOT,
} from "./overtime.data";

export const otRequestsMeta = {
  title: "Overtime Requests",
  subtitle:
    "Employee/self OT requests. Track requested vs approved and status flow.",
};

function pillTone(s: string) {
  if (s === "approved")
    return "border-green-600 text-green-700 dark:text-green-400 bg-green-500/5";
  if (s === "pending")
    return "border-amber-600 text-amber-700 dark:text-amber-400 bg-amber-500/5";
  if (s === "rejected")
    return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  if (s === "submitted")
    return "border-sky-600 text-sky-700 dark:text-sky-400 bg-sky-500/5";
  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

const STATUS_KEYS = [
  "ALL",
  "submitted",
  "pending",
  "approved",
  "rejected",
] as const;
type StatusKey = (typeof STATUS_KEYS)[number];

export default function OTRequestsGrid({
  selectedRow,
  onRowAction,
  onRequestPdf,
}: {
  selectedRow?: RowData | null;
  onRowAction: (action: string, row: RowData | null) => void;
  onRequestPdf?: (rows: RowData[], label: string) => void;
}) {
  const [q, setQ] = useState("");
  const [bu, setBu] = useState<SmartSelectValue>("ALL");
  const [site, setSite] = useState<SmartSelectValue>("ALL");
  const [team, setTeam] = useState<SmartSelectValue>("ALL");
  const [status, setStatus] = useState<StatusKey>("ALL");

  const buOptions = useMemo(() => withAll(BUS), []);
  const siteOptions = useMemo(() => withAll(SITES), []);

  const teamOptions = useMemo(() => {
    const filteredTeams = TEAMS.filter(
      (t) =>
        (bu === "ALL" ? true : t.bu === bu) &&
        (site === "ALL" ? true : t.site === site),
    );
    return withAllFrom(filteredTeams, (t) => ({
      label: t.code,
      value: t.code,
    }));
  }, [bu, site]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_OT_REQUESTS.filter((r) => {
      if (bu !== "ALL" && String((r as any).bu || "") !== bu) return false;
      if (site !== "ALL" && String((r as any).site || "") !== site)
        return false;
      if (team !== "ALL" && String((r as any).team || "") !== team)
        return false;
      if (status !== "ALL" && String((r as any).status || "") !== status)
        return false;

      if (!s) return true;

      const hay = [
        (r as any).requestNo,
        (r as any).empCode,
        (r as any).empName,
        (r as any).otType,
        (r as any).reason,
        (r as any).date,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return hay.includes(s);
    });
  }, [q, bu, site, team, status]);

  const label = useMemo(() => {
    const parts: string[] = [];
    if (bu !== "ALL") parts.push(String(bu));
    if (site !== "ALL") parts.push(String(site));
    if (team !== "ALL") parts.push(String(team));
    if (status !== "ALL") parts.push(String(status));
    return parts.join(" • ") || "All";
  }, [bu, site, team, status]);

  const cancelReq = (row: RowData) => {
    showConfirmToast({
      title: "Cancel request?",
      message: `Cancel ${(row as any).requestNo || (row as any).id}?`,
      yesLabel: "Cancel request",
      noLabel: "Back",
      onYes: async () => {
        toast.info("Cancelled (dummy).");
      },
    });
  };

  const renderControls = (close: () => void) => (
    <>
      <div className="sd-rbo__field min-w-[110px]">
        <SmartSelect
          type="single"
          value={bu}
          options={buOptions}
          placeholder="All"
          onChange={(v) => {
            setBu(v);
            setTeam("ALL");
          }}
        />
      </div>

      <div className="sd-rbo__field min-w-[110px]">
        <SmartSelect
          type="single"
          value={site}
          options={siteOptions}
          placeholder="All"
          onChange={(v) => {
            setSite(v);
            setTeam("ALL");
          }}
        />
      </div>

      <div className="sd-rbo__field min-w-[110px]">
        <SmartSelect
          type="single"
          value={team}
          options={teamOptions}
          placeholder="All"
          onChange={setTeam}
        />
      </div>

      <StatusChips
        items={STATUS_KEYS}
        value={status}
        onChange={setStatus}
        onItemClick={close} // ✅ close on chip click
      />

      <div className="sd-rbo__actions">
        <Button
          variant="outline"
          className="h-7 px-2 rounded-none"
          onClick={() => {
            close(); // ✅ close overlay
            onRequestPdf?.(filtered, label);
          }}
        >
          <FileText className="h-4 w-4 mr-1" /> PDF
        </Button>

        <Button
          className="h-7 px-2 rounded-none"
          onClick={() => {
            close(); // ✅ close overlay
            onRowAction("new", null);
          }}
        >
          <SquarePlus className="h-4 w-4 mr-1" /> New request
        </Button>

        <div className="sd-rbo__count border bg-[hsl(var(--card))] h-7 px-2 min-w-[44px] flex items-center justify-center rounded-none text-muted-foreground">
          {filtered.length}
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full h-full flex flex-col">
      {/* ✅ Header changed to 3-dot overlay (table below untouched) */}
      <div className="border-b px-3 py-2">
        <ResponsiveBarOverlay
          className="sd-rbo--ot"
          menuBtnClassName="border bg-[hsl(var(--card))] h-[30px] w-[34px] rounded-none inline-flex items-center justify-center"
          left={
            <SearchInput
              value={q}
              onChange={setQ}
              placeholder="Search request/employee/type…"
              className="h-[30px] rounded-none bg-[hsl(var(--card))]"
            />
          }
          right={({ close }) => renderControls(close)}
        />
      </div>

      {/* ✅ TABLE PART UNCHANGED */}
      <div className="px-3 py-3">
        <div className="border rounded-none overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[hsl(var(--card))]">
              <tr className="border-b">
                <th className="text-left font-semibold p-2 w-[52px]">S.No</th>
                <th className="text-left font-semibold p-2">Request</th>
                <th className="text-left font-semibold p-2">Employee</th>
                <th className="text-left font-semibold p-2">OT</th>
                <th className="text-left font-semibold p-2">
                  Actual vs Approved
                </th>
                <th className="text-left font-semibold p-2">Status</th>
                <th className="text-left font-semibold p-2 w-[220px]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((r, idx) => {
                const isSel =
                  selectedRow && (selectedRow as any).id === (r as any).id;
                const st = String((r as any).status || "—");
                const work = Number((r as any).actualWorkMins || 0);
                const actualOt = computeActualOT(work);
                const approved = Number((r as any).approvedMins || 0);

                return (
                  <tr
                    key={String((r as any).id || idx)}
                    className={cn(
                      "border-b hover:bg-[hsl(var(--accent))]/20",
                      isSel && "bg-[hsl(var(--accent))]/30",
                    )}
                  >
                    <td className="p-2">{idx + 1}</td>

                    <td className="p-2">
                      <div className="font-semibold text-[12px]">
                        {String((r as any).requestNo || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {String((r as any).date || "—")} •{" "}
                        {String((r as any).otType || "—")}
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="font-semibold text-[12px]">
                        {String((r as any).empName || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {String((r as any).empCode || "—")} •{" "}
                        {String((r as any).team || "—")}
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="text-[12px]">
                        {String((r as any).fromTime || "—")} →{" "}
                        {String((r as any).toTime || "—")}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Requested:{" "}
                        {minsToHHMM(Number((r as any).requestedMins || 0))}
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="text-[12px]">
                        Actual: {minsToHHMM(actualOt)}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Approved: {minsToHHMM(approved)}
                      </div>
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
                      {(r as any).approvalRemark ? (
                        <div className="mt-1 text-[11px] text-muted-foreground truncate">
                          {String((r as any).approvalRemark)}
                        </div>
                      ) : null}
                    </td>

                    <td className="p-2">
                      <div className="flex items-center gap-1">
                        <IconButton
                          title="Info"
                          onClick={() => toast.info("Info (dummy).")}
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

                        <IconButton
                          title="PDF"
                          onClick={() => onRowAction("pdf", r)}
                        >
                          <FileText className="w-4 h-4" />
                        </IconButton>

                        {st === "pending" || st === "submitted" ? (
                          <button
                            onClick={() => cancelReq(r)}
                            className="border bg-[hsl(var(--card))] px-2 py-[3px] text-[11px] rounded-none"
                          >
                            Cancel
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!filtered.length ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-6 text-center text-xs text-muted-foreground"
                  >
                    No requests.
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
