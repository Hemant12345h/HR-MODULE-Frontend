"use client";

import React, { useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { cn } from "@/lib/utils";
import { ClipboardCheck, ListTree } from "lucide-react";
import { pillToneCommon } from "@/store/pillTones";
import SearchInput from "@/compos/other/SearchInput";
import ResponsiveBarOverlay from "@/compos/other/ResponsiveBarOverlay";
import ResponsiveDataTable, {
  type RdtColumn,
  type RdtAction,
} from "@/compos/other/ResponsiveDataTable";
import { Button } from "@/components/ui/button";

import { DUMMY_REG_REQUESTS } from "./regularization.data";

export const regApprovalsMeta = {
  title: "Regularization Approvals",
  subtitle:
    "Supervisor/HR queue: approve/reject changes with remark + audit trail.",
};


export default function RegularizationApprovalsGrid({
  selectedRow,
  onRowAction,
}: {
  selectedRow?: RowData | null;
  onRowAction: (action: string, row: RowData) => void;
}) {
  const [q, setQ] = useState("");
  const [onlyPending, setOnlyPending] = useState(true);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DUMMY_REG_REQUESTS.filter((r) => {
      const st = String((r as any).status || "");
      if (onlyPending && st !== "pending") return false;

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
  }, [q, onlyPending]);

  const columns = useMemo<RdtColumn<RowData>[]>(() => {
    return [
      { key: "sno", header: "S.No", label: "S.No", kind: "index", thClassName: "w-[52px]" },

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
        key: "chg",
        header: "Change",
        label: "Change",
        kind: "twoLine",
        primary: "___changeLine",
        secondary: ["reason"],
      },

      {
        key: "st",
        header: "Status",
        label: "Status",
        kind: "statusPill",
        value: "status",
        tone: pillToneCommon,
      },

      {
        key: "act",
        header: "Actions",
        label: "Actions",
        kind: "actions",
        thClassName: "w-[190px]",
        tdClassName: "sd-rtable__actions",
      },
    ];
  }, []);

  // Hack: we need "Change" as a computed string but we promised "config only".
  // So we compute it once here by mapping rows into a light view-model.
  const viewRows = useMemo(() => {
    return rows.map((r) => {
      const cur = `${String((r as any).currentIn || "—")}→${String((r as any).currentOut || "—")}`;
      const req = `${String((r as any).requestedIn || "—")}→${String((r as any).requestedOut || "—")}`;
      return Object.assign({}, r as any, { ___changeLine: `${cur} → ${req}` }) as RowData;
    });
  }, [rows]);

  const actions = useMemo<RdtAction<RowData>[]>(() => {
    return [
      {
        key: "open",
        label: "Open",
        type: "button",
        variant: "outline",
        className: "h-7 px-2 rounded-none text-xs",
        onClick: (r) => onRowAction("open", r),
      },
      {
        key: "timeline",
        label: "Timeline",
        type: "button",
        variant: "outline",
        className: "h-7 px-2 rounded-none text-xs",
        icon: ListTree,
        onClick: (r) => onRowAction("timeline", r),
      },
    ];
  }, [onRowAction]);

  return (
    <div className="w-full h-full flex flex-col">
      {/* Top bar (3-dot + overlay) */}
      <div className="border-b px-3 py-2">
        <ResponsiveBarOverlay
          menuBtnClassName="border bg-[hsl(var(--card))] h-[30px] w-[34px] rounded-none inline-flex items-center justify-center"
          left={
            <SearchInput
              value={q}
              onChange={setQ}
              placeholder="Search request/employee/type…"
              className="h-[30px] rounded-none bg-[hsl(var(--card))]"
            />
          }
          right={({ close }) => (
            <>
              <Button
                variant="outline"
                className={cn(
                  "h-7 px-2 rounded-none text-xs",
                  onlyPending
                    ? "bg-amber-500/10 border-amber-600 text-amber-700 dark:text-amber-400"
                    : "bg-[hsl(var(--card))]"
                )}
                onClick={() => {
                  setOnlyPending((p) => !p);
                  close();
                }}
              >
                Pending only
              </Button>

              <div className="border bg-[hsl(var(--card))] h-7 px-2 rounded-none inline-flex items-center gap-2 text-xs text-muted-foreground">
                <ClipboardCheck className="w-4 h-4" />
                Queue:
                <span className="font-medium text-foreground">{viewRows.length}</span>
              </div>
            </>
          )}
        />
      </div>

      {/* Table */}
      <div className="px-3 py-3">
        <ResponsiveDataTable<RowData>
          rows={viewRows}
          columns={columns}
          actions={actions}
          rowKey={(r) => String((r as any).id)}
          rowClassName={(r) =>
            selectedRow && (selectedRow as any).id === (r as any).id
              ? "bg-[hsl(var(--accent))]/30"
              : ""
          }
          emptyText="No items."
        />
      </div>
    </div>
  );
}
