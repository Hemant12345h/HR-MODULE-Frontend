// src/views/org/superadmin/vms/tabs/heartbeat/HeartbeatTab.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Eye, Pause, Radio, RefreshCcw } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import StatusChips from "@/compos/other/StatusChips";
import AnimateButton from "@/compos/other/AnimateButton";
import ResponsiveDataTable, {
  type RdtColumn,
} from "@/compos/other/ResponsiveDataTable";
import {
  listHeartbeatDetails,
  listHeartbeatGrouped,
} from "./heartbeat.api";
import type {
  HeartbeatDetailRow,
  HeartbeatGroupedRow,
  HeartbeatViewMode,
} from "./heartbeat.types";
import HeartbeatDetailsDrawer from "./HeartbeatDetailsDrawer";

const VIEW_ITEMS: readonly HeartbeatViewMode[] = ["grouped", "details"] as const;

function todayYmd() {
  return new Date().toISOString().slice(0, 10);
}

function dash(v: any) {
  const s = String(v ?? "").trim();
  return s || "—";
}

function boolText(v: any) {
  if (v === true) return "Busy";
  if (v === false) return "Idle";
  return "—";
}

function statusTone(status: string) {
  const s = String(status || "").toLowerCase();

  if (["connected", "reachable", "running", "ok", "success"].includes(s)) {
    return "border-emerald-600 text-emerald-700 bg-emerald-50";
  }

  if (["disconnected", "unreachable", "failed", "error"].includes(s)) {
    return "border-red-600 text-red-700 bg-red-50";
  }

  if (["sync", "backup", "version-check"].includes(s)) {
    return "border-orange-500 text-orange-700 bg-orange-50";
  }

  return "border-border text-muted-foreground bg-[hsl(var(--card))]";
}

function groupedVal(row: HeartbeatGroupedRow, normalKey: string, groupedKey: string) {
  return (row as any)[groupedKey] ?? (row as any)[normalKey];
}

export default function HeartbeatTab() {
  const [mode, setMode] = useState<HeartbeatViewMode>("grouped");
  const [autoRefresh, setAutoRefresh] = useState(false);

  const [fromDate, setFromDate] = useState(todayYmd());
  const [toDate, setToDate] = useState(todayYmd());

  const [groupedRows, setGroupedRows] = useState<HeartbeatGroupedRow[]>([]);
  const [detailRows, setDetailRows] = useState<HeartbeatDetailRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<
    HeartbeatGroupedRow | HeartbeatDetailRow | null
  >(null);

  const count = useMemo(
    () => (mode === "grouped" ? groupedRows.length : detailRows.length),
    [mode, groupedRows.length, detailRows.length],
  );

  const openDetails = (row: HeartbeatGroupedRow | HeartbeatDetailRow) => {
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const load = async () => {
    try {
      setLoading(true);

      if (mode === "grouped") {
        const r = await listHeartbeatGrouped({
          from_date: fromDate,
          to_date: toDate,
        });
        setGroupedRows(r.data || []);
      } else {
        const r = await listHeartbeatDetails({
          from_date: fromDate,
          to_date: toDate,
        });
        setDetailRows(r.data || []);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to load heartbeat data.");
      setGroupedRows([]);
      setDetailRows([]);
    } finally {
      setLoading(false);
    }
  };

  const groupedColumns = useMemo<RdtColumn<HeartbeatGroupedRow>[]>(
    () => [
      {
        key: "vessel",
        header: "Vessel",
        label: "Vessel",
        kind: "twoLine",
        primary: "vessel_name",
        secondary: ["vessel_code", "imo_no"],
        thClassName: "min-w-[260px]",
      },
      {
        key: "org",
        header: "Organisation",
        label: "Organisation",
        kind: "twoLine",
        primary: "org_name",
        thClassName: "min-w-[180px]",
      },
      {
        key: "entries",
        header: "Entries",
        label: "Entries",
        kind: "custom",
        thClassName: "min-w-[90px]",
        render: (r) => dash(r.total_entries),
        sortOptions: [{ label: "Entries", value: "total_entries" }],
      },
      {
        key: "last_time",
        header: "Last Seen",
        label: "Last Seen",
        kind: "twoLine",
        primary: "max_heartbeat_at",
        secondary: ["max_created_at"],
        thClassName: "min-w-[180px]",
      },
      {
        key: "db_status",
        header: "DB",
        label: "DB",
        kind: "statusPill",
        value: (r) => groupedVal(r, "db_status", "last_db_status"),
        tone: statusTone,
        thClassName: "min-w-[120px]",
      },
      {
        key: "backend_status",
        header: "Backend",
        label: "Backend",
        kind: "statusPill",
        value: (r) => groupedVal(r, "backend_status", "last_backend_status"),
        tone: statusTone,
        thClassName: "min-w-[130px]",
      },
      {
        key: "job",
        header: "Current Job",
        label: "Current Job",
        kind: "custom",
        thClassName: "min-w-[180px]",
        render: (r) => (
          <>
            <div className="font-semibold">
              {dash(groupedVal(r, "current_job", "last_current_job"))}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {boolText(groupedVal(r, "is_busy", "last_is_busy"))}
            </div>
          </>
        ),
        sortOptions: [
          {
            label: "Current Job",
            value: (r) => groupedVal(r, "current_job", "last_current_job"),
          },
        ],
      },
      {
        key: "last_error",
        header: "Last Error",
        label: "Last Error",
        kind: "custom",
        thClassName: "min-w-[220px]",
        render: (r) => (
          <>
            <div className="font-semibold">{dash(r.last_error?.label)}</div>
            <div className="text-[11px] text-muted-foreground truncate max-w-[260px]">
              {dash(r.last_error?.value)}
            </div>
          </>
        ),
      },
      {
        key: "actions",
        header: "View",
        label: "View",
        kind: "custom",
        thClassName: "w-[70px] text-center",
        tdClassName: "text-center",
        render: (r) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 rounded-none px-2"
            onClick={(e) => {
              e.stopPropagation();
              openDetails(r);
            }}
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
        ),
      },
    ],
    [],
  );

  const detailColumns = useMemo<RdtColumn<HeartbeatDetailRow>[]>(
    () => [
      {
        key: "vessel",
        header: "Vessel",
        label: "Vessel",
        kind: "twoLine",
        primary: "vessel_name",
        secondary: ["vessel_code", "imo_no"],
        thClassName: "min-w-[260px]",
      },
      {
        key: "org",
        header: "Organisation",
        label: "Organisation",
        kind: "twoLine",
        primary: "org_name",
        thClassName: "min-w-[180px]",
      },
      {
        key: "time",
        header: "Time",
        label: "Time",
        kind: "twoLine",
        primary: "heartbeat_at",
        secondary: ["created_at"],
        thClassName: "min-w-[180px]",
      },
      {
        key: "agent_status",
        header: "Agent",
        label: "Agent",
        kind: "statusPill",
        value: "agent_status",
        tone: statusTone,
        thClassName: "min-w-[120px]",
      },
      {
        key: "db_status",
        header: "DB",
        label: "DB",
        kind: "statusPill",
        value: "db_status",
        tone: statusTone,
        thClassName: "min-w-[120px]",
      },
      {
        key: "backend_status",
        header: "Backend",
        label: "Backend",
        kind: "statusPill",
        value: "backend_status",
        tone: statusTone,
        thClassName: "min-w-[130px]",
      },
      {
        key: "job",
        header: "Job",
        label: "Job",
        kind: "custom",
        thClassName: "min-w-[170px]",
        render: (r) => (
          <>
            <div className="font-semibold">{dash(r.current_job)}</div>
            <div className="text-[11px] text-muted-foreground">
              {boolText(r.is_busy)}
            </div>
          </>
        ),
        sortOptions: [{ label: "Current Job", value: "current_job" }],
      },
      {
        key: "pending",
        header: "Pending",
        label: "Pending",
        kind: "custom",
        thClassName: "min-w-[120px]",
        render: (r) => {
          const total = Array.isArray(r.pending_rows)
            ? r.pending_rows.reduce(
                (sum, x) => sum + Number(x.pending_count || 0),
                0,
              )
            : 0;

          return (
            <>
              <div className="font-semibold">{total}</div>
              <div className="text-[11px] text-muted-foreground">
                {dash(r.pending_rows_status)}
              </div>
            </>
          );
        },
      },
      {
        key: "last_error",
        header: "Last Error",
        label: "Last Error",
        kind: "custom",
        thClassName: "min-w-[220px]",
        render: (r) => (
          <>
            <div className="font-semibold">{dash(r.last_error?.label)}</div>
            <div className="text-[11px] text-muted-foreground truncate max-w-[260px]">
              {dash(r.last_error?.value)}
            </div>
          </>
        ),
      },
      {
        key: "actions",
        header: "View",
        label: "View",
        kind: "custom",
        thClassName: "w-[70px] text-center",
        tdClassName: "text-center",
        render: (r) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 rounded-none px-2"
            onClick={(e) => {
              e.stopPropagation();
              openDetails(r);
            }}
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
        ),
      },
    ],
    [],
  );

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (!autoRefresh) return;

    const t = window.setInterval(() => {
      load();
    }, 15000);

    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, mode, fromDate, toDate]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex flex-row items-center gap-2">
          <AnimateButton
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
            showText
            label="Auto"
            iconOn={Radio}
            iconOff={Pause}
            titleOn="Auto refresh ON"
            titleOff="Auto refresh OFF"
          />

          <StatusChips<HeartbeatViewMode>
            items={VIEW_ITEMS}
            value={mode}
            onChange={setMode}
            layout="auto"
            fixedChipWidth="95px"
          />

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-[28px] border bg-transparent px-2 text-xs outline-none"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-[28px] border bg-transparent px-2 text-xs outline-none"
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs"
            onClick={load}
            disabled={loading}
          >
            <RefreshCcw className="h-3.5 w-3.5 mr-1" />
            Refresh
          </Button>

          <div className="text-[11px] text-muted-foreground ml-auto">
            {loading ? "Loading…" : `${count}`}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        {mode === "grouped" ? (
          <ResponsiveDataTable<HeartbeatGroupedRow>
            rows={groupedRows}
            columns={groupedColumns}
            rowKey={(r, idx) => `${r.imo_no || idx}-${idx}`}
            emptyText={loading ? "Loading heartbeat data..." : "No heartbeat data found."}
            showSerial
            onRowClick={(r) => openDetails(r)}
          />
        ) : (
          <ResponsiveDataTable<HeartbeatDetailRow>
            rows={detailRows}
            columns={detailColumns}
            rowKey={(r, idx) => `${r.imo_no || idx}-${r.created_at || idx}`}
            emptyText={loading ? "Loading heartbeat entries..." : "No heartbeat entries found."}
            showSerial
            onRowClick={(r) => openDetails(r)}
          />
        )}
      </div>

      <HeartbeatDetailsDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        row={selectedRow}
        mode={mode}
      />
    </div>
  );
}