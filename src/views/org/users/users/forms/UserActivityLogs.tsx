// erp-frontend\src\views\org\users\users\forms\UserActivityLogs.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import SearchInput from "@/compos/other/SearchInput";
import SmartDatePicker, { type DateRangeValue } from "@/compos/other/SmartDatePicker";
import ResponsiveDataTable, { type RdtColumn } from "@/compos/other/ResponsiveDataTable";
import { toast } from "react-toastify";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { UserLogView } from "../users.types";

export const formMeta = {
  title: "User Activity Logs",
  subtitle: "Audit trail for user changes (delete/activate/deactivate/update/resend).",
};

const API_PREFIX = "/org";

/* ---------------- small http helpers ---------------- */

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- APIs ---------------- */

async function listLogs(params: { uid?: string; q?: string; from?: string; to?: string }): Promise<UserLogView[]> {
  const qs = new URLSearchParams();
  if (params.uid) qs.set("uid", params.uid);
  if (params.q) qs.set("q", params.q);
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);

  return get<UserLogView[]>(`${API_PREFIX}/users/logs?${qs.toString()}`);
}

/* ---------------- UI helpers ---------------- */

function toneAction(a: string) {
  const v = (a || "").toLowerCase();
  if (v.includes("delete")) return "border-red-600 text-red-700 bg-red-500/5";
  if (v.includes("deactivate")) return "border-amber-600 text-amber-700 bg-amber-500/5";
  if (v.includes("activate")) return "border-green-600 text-green-700 bg-green-500/5";
  if (v.includes("update")) return "border-blue-600 text-blue-700 bg-blue-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-[hsl(var(--card))]";
}

export default function UserActivityLogs({
  uid,
  onPickUser,
}: {
  uid?: string;
  onPickUser?: () => void;
}) {
  const [rows, setRows] = useState<UserLogView[]>([]);
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState("");
  const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" });

  const reqSeq = useRef(0);

  const load = async () => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const list = await listLogs({
        uid: uid || "",
        q: q.trim(),
        from: range?.from || "",
        to: range?.to || "",
      });
      if (seq !== reqSeq.current) return;
      setRows(list || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load logs.");
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  useEffect(() => {
    const t = setTimeout(() => load(), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, range?.from, range?.to]);

  const columns: RdtColumn<UserLogView>[] = useMemo(
    () => [
      {
        key: "when",
        header: "When",
        label: "When",
        kind: "twoLine",
        primary: (r) => (r.created_at ? new Date(r.created_at).toLocaleString() : "—"),
        secondary: [
          (r) => (r.ip ? `IP: ${r.ip}` : ""),
          (r) => (r.ua ? `UA: ${String(r.ua).slice(0, 48)}${String(r.ua).length > 48 ? "…" : ""}` : ""),
        ],
        thClassName: "w-[300px]",
      },
      {
        key: "who",
        header: "Actor",
        label: "Actor",
        kind: "twoLine",
        primary: (r) => r.actor_email || "—",
        secondary: [(r) => (r.actor_user_id ? `UserID: ${r.actor_user_id}` : "")],
        thClassName: "w-[220px]",
      },
      {
        key: "action",
        header: "Action",
        label: "Action",
        kind: "statusPill",
        value: (r) => r.action,
        remark: (r) => r.field ? `Field: ${r.field}` : "",
        tone: (s) => toneAction(s),
        thClassName: "w-[180px]",
      },
      {
        key: "change",
        header: "Change",
        label: "Change",
        kind: "twoLine",
        primary: (r) => {
          const o = r.old_value ?? "";
          const n = r.new_value ?? "";
          if (!o && !n) return "—";
          return `${o || "—"} → ${n || "—"}`;
        },
        secondary: [(r) => (r.uid ? `UID: ${r.uid}` : "")],
      },
      {
        key: "remarks",
        header: "Remarks",
        label: "Remarks",
        kind: "custom",
        render: (r) => (
          <div className="text-[11px] text-muted-foreground whitespace-pre-wrap">
            {r.remarks || "—"}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="p-4 md:p-6 space-y-3">
      <Card className="p-3 rounded-none border bg-[hsl(var(--card))]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">
              {uid ? `Activity logs for UID: ${uid}` : "Activity logs (all users)"}
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Search + date range filters.
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
            <div className="w-full md:w-[320px]">
              <SearchInput value={q} onChange={setQ} placeholder="Search action / actor / remarks..." />
            </div>

            <div className="w-full md:w-[260px] border">
              <SmartDatePicker
                mode="range"
                value={range}
                onChange={(v) => setRange((v as any) || { from: "", to: "" })}
                placeholder="Date range"
              />
            </div>

            {onPickUser ? (
              <button type="button" className="btn-pressable border px-3 h-[34px] text-[12px]" onClick={onPickUser}>
                Pick User
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      <div className="h-[70vh]">
        <ResponsiveDataTable<UserLogView>
          rows={rows}
          columns={columns}
          rowKey={(r) => r.log_id}
          emptyText={loading ? "Loading…" : "No logs found."}
        />
      </div>
    </div>
  );
}

(UserActivityLogs as any).formMeta = formMeta;
