"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { SquarePlus, Pencil, Copy, FileText, ListTree } from "lucide-react";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { pillToneCommon } from "@/store/pillTones";

import SmartSelect, { type SmartSelectValue } from "@/compos/other/SmartSelect";
import { Button } from "@/components/ui/button";
import SearchInput from "@/compos/other/SearchInput";
import ResponsiveBarOverlay from "@/compos/other/ResponsiveBarOverlay";
import StatusChips from "@/compos/other/StatusChips";
import { withAll, withAllFrom } from "@/compos/other/selectOptions";

import ResponsiveDataTable, {
  type RdtColumn,
  type RdtAction,
} from "@/compos/other/ResponsiveDataTable";

import { BUS, SITES, TEAMS, DUMMY_REG_REQUESTS } from "./regularization.data";

export const regRequestsMeta = {
  title: "Attendance Regularization",
  subtitle:
    "Request fix for missing punch / late / wrong shift / forgot swipe with workflow status.",
};

const STATUS_KEYS = [
  "ALL",
  "draft",
  "pending",
  "approved",
  "rejected",
] as const;
type StatusKey = (typeof STATUS_KEYS)[number];

export default function RegularizationRequestsGrid({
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
    const filtered = TEAMS.filter(
      (t) =>
        (bu === "ALL" ? true : t.bu === bu) &&
        (site === "ALL" ? true : t.site === site),
    );
    return withAllFrom(filtered, (t) => ({ label: t.code, value: t.code }));
  }, [bu, site]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_REG_REQUESTS.filter((r) => {
      if (bu !== "ALL" && String((r as any).bu || "") !== bu) return false;
      if (site !== "ALL" && String((r as any).site || "") !== site)
        return false;
      if (team !== "ALL" && String((r as any).team || "") !== team)
        return false;
      if (status !== "ALL" && String((r as any).status || "") !== status)
        return false;

      if (!s) return true;
      const hay = [
        (r as any).reqNo,
        (r as any).empCode,
        (r as any).empName,
        (r as any).type,
        (r as any).date,
        (r as any).reason,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(s);
    });
  }, [q, bu, site, team, status]);

  const label = useMemo(() => {
    const parts = [];
    if (bu !== "ALL") parts.push(String(bu));
    if (site !== "ALL") parts.push(String(site));
    if (team !== "ALL") parts.push(String(team));
    if (status !== "ALL") parts.push(status);
    return parts.join(" • ") || "All";
  }, [bu, site, team, status]);

  const cancelReq = (row: RowData) => {
    showConfirmToast({
      title: "Cancel request?",
      message: `Cancel ${(row as any).reqNo || (row as any).id}?`,
      yesLabel: "Cancel",
      noLabel: "Back",
      onYes: async () => {
        toast.info("Cancelled (dummy).");
      },
    });
  };

  const columns = useMemo<RdtColumn<RowData>[]>(() => {
    return [
      {
        key: "sno",
        header: "S.No",
        label: "S.No",
        kind: "index",
        thClassName: "w-[52px]",
      },

      {
        key: "req",
        header: "Request",
        label: "Request",
        kind: "twoLine",
        primary: "reqNo",
        secondary: ["date", "type"],
      },

      {
        key: "emp",
        header: "Employee",
        label: "Employee",
        kind: "twoLine",
        primary: "empName",
        secondary: ["empCode", "team"],
      },

      {
        key: "cur",
        header: "Current",
        label: "Current",
        kind: "shiftBlock",
        inPath: "currentIn",
        outPath: "currentOut",
        sub: ["currentShift", "currentStatus"],
      },

      {
        key: "reqd",
        header: "Requested",
        label: "Requested",
        kind: "shiftBlock",
        inPath: "requestedIn",
        outPath: "requestedOut",
        sub: ["requestedShift", "requestedStatus"],
      },

      {
        key: "st",
        header: "Status",
        label: "Status",
        kind: "statusPill",
        value: "status",
        remark: "approvalRemark",
        tone: pillToneCommon,
      },

      {
        key: "act",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[230px]",
        tdClassName: "sd-rtable__actions",
      },
    ];
  }, []);

  const actions = useMemo<RdtAction<RowData>[]>(() => {
    return [
      {
        key: "timeline",
        label: "Timeline",
        icon: ListTree,
        onClick: (r) => onRowAction("timeline", r),
      },
      {
        key: "edit",
        label: "Edit",
        icon: Pencil,
        onClick: (r) => onRowAction("edit", r),
      },
      {
        key: "clone",
        label: "Clone",
        icon: Copy,
        onClick: (r) => onRowAction("clone", r),
      },
      {
        key: "pdf",
        label: "PDF",
        icon: FileText,
        onClick: (r) => onRowAction("pdf", r),
      },
      {
        key: "cancel",
        label: "Cancel",
        type: "button",
        variant: "outline",
        className: "h-[26px] px-2 text-[11px]",
        show: (r) => {
          const st = String((r as any).status || "");
          return st === "pending" || st === "submitted" || st === "draft";
        },
        onClick: (r) => cancelReq(r),
      },
    ];
  }, [onRowAction]);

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
        onItemClick={close}
      />

      <div className="sd-rbo__actions">
        <Button
          variant="outline"
          className="h-7 px-2 rounded-none"
          onClick={() => {
            close();
            onRequestPdf?.(rows, label);
          }}
        >
          <FileText className="h-4 w-4 mr-1" /> PDF
        </Button>

        <Button
          className="h-7 px-2 rounded-none"
          onClick={() => {
            close();
            onRowAction("new", null);
          }}
        >
          <SquarePlus className="h-4 w-4 mr-1" /> New
        </Button>

        <div className="sd-rbo__count border bg-[hsl(var(--card))] h-7 px-2 min-w-[44px] flex items-center justify-center rounded-none text-muted-foreground">
          {rows.length}
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2">
        <ResponsiveBarOverlay
          className="sd-rbo--reg"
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

      <div className="px-3 py-3">
        <ResponsiveDataTable<RowData>
          rows={rows}
          columns={columns}
          actions={actions}
          rowKey={(r) => String((r as any).id)}
          rowClassName={(r) =>
            selectedRow && (selectedRow as any).id === (r as any).id
              ? "bg-[hsl(var(--accent))]/30"
              : ""
          }
          emptyText="No requests."
        />
      </div>
    </div>
  );
}
