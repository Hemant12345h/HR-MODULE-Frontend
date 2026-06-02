// src/views/org/superadmin/vms/tabs/synclogs/SyncLogsTab.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Pause, Radio, RefreshCcw, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import SearchInput from "@/compos/other/SearchInput";
import StatusChips from "@/compos/other/StatusChips";
import AnimateButton from "@/compos/other/AnimateButton";
import { Button } from "@/components/ui/button";
import { deleteSyncLog, deleteSyncLogs, listSyncLogs } from "./synclogs.api";
import type { SyncLogRow, SyncLogStatusFilter } from "./synclogs.types";

const STATUS_ITEMS: readonly SyncLogStatusFilter[] = [
  "ALL",
  "success",
  "failed",
] as const;

function fmt(v?: string | null) {
  const s = String(v || "").trim();
  return s || "—";
}

function shortText(v: any, max = 160) {
  const s =
    typeof v === "string"
      ? v
      : v === null || v === undefined
      ? ""
      : JSON.stringify(v);

  if (!s.trim()) return "—";
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function badgeCls(status?: string | null) {
  const s = String(status || "").toLowerCase();

  if (s === "success") return "border-green-600 text-green-700 bg-green-500/5";
  if (s === "failed") return "border-red-600 text-red-700 bg-red-500/5";

  return "border-blue-600 text-blue-700 bg-blue-500/5";
}

export default function SyncLogsTab() {
  const [rows, setRows] = useState<SyncLogRow[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const [autoRefresh, setAutoRefresh] = useState(false);
  const [status, setStatus] = useState<SyncLogStatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [tableName, setTableName] = useState("");
  const [action, setAction] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(100);
  const [total, setTotal] = useState(0);
  const [timezone, setTimezone] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / Math.max(limit, 1))),
    [total, limit],
  );

  const selectedIds = useMemo(
    () => Object.keys(selected).filter((id) => selected[id]),
    [selected],
  );

  const allPageSelected = useMemo(() => {
    if (!rows.length) return false;
    return rows.every((r) => r.log_id && selected[r.log_id]);
  }, [rows, selected]);

  const load = async (targetPage = page) => {
    try {
      setLoading(true);

      const r = await listSyncLogs({
        page: targetPage,
        limit,
        status,
        table_name: tableName,
        action,
        search,
      });

      setRows(r.rows || []);
      setTotal(r.total || 0);
      setTimezone(r.timezone || null);
      setPage(r.page || targetPage);
      setSelected({});
    } catch (e: any) {
      toast.error(e?.message || "Failed to load sync logs.");
      setRows([]);
      setTotal(0);
      setSelected({});
    } finally {
      setLoading(false);
    }
  };

  const toggleAllPage = (checked: boolean) => {
    const next = { ...selected };

    for (const r of rows) {
      if (!r.log_id) continue;
      if (checked) next[r.log_id] = true;
      else delete next[r.log_id];
    }

    setSelected(next);
  };

  const deleteOne = async (logId: string) => {
    if (!logId) return;

    const ok = window.confirm("Delete this sync log?");
    if (!ok) return;

    try {
      setDeleting(true);
      const r = await deleteSyncLog(logId);
      toast.success(`Deleted ${r.deleted_count || 0} log.`);
      await load(page);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete sync log.");
    } finally {
      setDeleting(false);
    }
  };

  const deleteSelected = async () => {
    if (!selectedIds.length) {
      toast.info("Select at least one log.");
      return;
    }

    const ok = window.confirm(`Delete ${selectedIds.length} selected log(s)?`);
    if (!ok) return;

    try {
      setDeleting(true);
      const r = await deleteSyncLogs({ log_ids: selectedIds });
      toast.success(`Deleted ${r.deleted_count || 0} log(s).`);
      await load(page);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete selected logs.");
    } finally {
      setDeleting(false);
    }
  };

  const deleteAll = async () => {
    const ok = window.confirm(
      "Delete all sync logs matching current Status/Table/Action filters? Search text is not applied for delete.",
    );
    if (!ok) return;

    try {
      setDeleting(true);

      const r = await deleteSyncLogs({
        delete_all: status === "ALL" && !tableName.trim() && !action.trim(),
        status,
        table_name: tableName.trim(),
        action: action.trim(),
      });

      toast.success(`Deleted ${r.deleted_count || 0} log(s).`);
      await load(1);
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete logs.");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      setPage(1);
      load(1);
    }, 300);

    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search, tableName, action, limit]);

  useEffect(() => {
    if (!autoRefresh) return;

    const t = window.setInterval(() => {
      load(page);
    }, 15000);

    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, page, limit, status, tableName, action, search]);

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

          <StatusChips<SyncLogStatusFilter>
            items={STATUS_ITEMS}
            value={status}
            onChange={setStatus}
            layout="auto"
            fixedChipWidth="90px"
          />

          <input
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="Table name"
            className="h-[28px] w-[180px] border bg-transparent px-2 text-xs outline-none"
          />

          <input
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="Action"
            className="h-[28px] w-[140px] border bg-transparent px-2 text-xs outline-none"
          />

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search error / table / row key..."
          />

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="h-[28px] border bg-transparent px-2 text-xs"
          >
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
            <option value={250}>250 / page</option>
            <option value={500}>500 / page</option>
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs"
            onClick={() => load(page)}
            disabled={loading || deleting}
          >
            <RefreshCcw className="h-3.5 w-3.5 mr-1" />
            Refresh
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs text-red-700"
            onClick={deleteSelected}
            disabled={loading || deleting || selectedIds.length === 0}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Delete Selected
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs text-red-700"
            onClick={deleteAll}
            disabled={loading || deleting || total === 0}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Delete All
          </Button>

          <div className="text-[11px] text-muted-foreground ml-auto">
            {loading
              ? "Loading…"
              : `${total} logs${timezone ? ` • ${timezone}` : ""}`}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <table className="w-full text-xs border-collapse">
          <thead className="sticky top-0 z-10 bg-[hsl(var(--card))]">
            <tr className="border-b">
              <th className="text-left p-2 w-[42px]">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={(e) => toggleAllPage(e.target.checked)}
                  disabled={loading || deleting || rows.length === 0}
                />
              </th>
              <th className="text-left p-2 min-w-[160px]">Created At</th>
              <th className="text-left p-2 min-w-[90px]">Status</th>
              <th className="text-left p-2 min-w-[110px]">Action</th>
              <th className="text-left p-2 min-w-[170px]">Table</th>
              <th className="text-left p-2 min-w-[130px]">IMO</th>
              <th className="text-left p-2 min-w-[170px]">Row Key</th>
              <th className="text-left p-2 min-w-[320px]">Actual Error</th>
              <th className="text-left p-2 min-w-[320px]">Payload</th>
              <th className="text-left p-2 min-w-[90px]">Delete</th>
            </tr>
          </thead>

          <tbody>
            {!loading && rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-4 text-muted-foreground">
                  No sync logs found.
                </td>
              </tr>
            ) : null}

            {rows.map((r, idx) => (
              <tr
                key={String(r.log_id || idx)}
                className="border-b hover:bg-[hsl(var(--accent))]/20"
              >
                <td className="p-2 align-top">
                  <input
                    type="checkbox"
                    checked={!!selected[r.log_id]}
                    onChange={(e) =>
                      setSelected((old) => ({
                        ...old,
                        [r.log_id]: e.target.checked,
                      }))
                    }
                    disabled={!r.log_id || loading || deleting}
                  />
                </td>

                <td className="p-2 align-top whitespace-nowrap">
                  {fmt(r.created_at)}
                </td>

                <td className="p-2 align-top">
                  <span
                    className={`border px-2 py-[2px] rounded-none text-[11px] ${badgeCls(
                      r.status,
                    )}`}
                  >
                    {r.status || "—"}
                  </span>
                </td>

                <td className="p-2 align-top">{r.action || "—"}</td>
                <td className="p-2 align-top">{r.table_name || "—"}</td>
                <td className="p-2 align-top">{r.imo_no || "—"}</td>

                <td className="p-2 align-top">
                  <div>{r.row_key_name || "—"}</div>
                  <div className="text-muted-foreground break-all">
                    {r.row_key_value || "—"}
                  </div>
                </td>

                <td className="p-2 align-top">
                  <pre className="whitespace-pre-wrap break-words text-[11px] max-w-[420px]">
                    {shortText(r.error_message, 700)}
                  </pre>
                </td>

                <td className="p-2 align-top">
                  <pre className="whitespace-pre-wrap break-words text-[11px] max-w-[420px]">
                    {shortText(r.payload, 700)}
                  </pre>
                </td>

                <td className="p-2 align-top">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-[26px] rounded-none text-xs text-red-700"
                    disabled={loading || deleting || !r.log_id}
                    onClick={() => deleteOne(r.log_id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t px-3 py-2 flex items-center justify-between gap-2">
        <div className="text-[11px] text-muted-foreground">
          Page {page} of {totalPages}
          {selectedIds.length ? ` • ${selectedIds.length} selected` : ""}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs"
            disabled={loading || deleting || page <= 1}
            onClick={() => {
              const p = Math.max(1, page - 1);
              setPage(p);
              load(p);
            }}
          >
            Prev
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[28px] rounded-none text-xs"
            disabled={loading || deleting || page >= totalPages}
            onClick={() => {
              const p = Math.min(totalPages, page + 1);
              setPage(p);
              load(p);
            }}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}