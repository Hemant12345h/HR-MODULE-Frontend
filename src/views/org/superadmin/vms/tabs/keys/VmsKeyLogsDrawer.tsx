// src/views/org/superadmin/vms/tabs/keys/VmsKeyLogsDrawer.tsx
"use client";

import React, { useEffect, useState } from "react";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker, { type DateRangeValue } from "@/compos/other/SmartDatePicker";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { listLogs } from "./keys.api";
import type { VmsKeyGridRow, VmsKeyLogRow } from "./keys.types";

function fmt(v?: string | null) {
  const s = String(v || "").trim();
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleString();
}

function ymdOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function VmsKeyLogsDrawer({
  open,
  onOpenChange,
  tenantId,
  row,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string;
  row: VmsKeyGridRow | null;
}) {
  const [range, setRange] = useState<DateRangeValue>({
    from: ymdOffset(-30),
    to: ymdOffset(0),
  });
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<VmsKeyLogRow[]>([]);

  const load = async () => {
    if (!tenantId) return;

    try {
      setLoading(true);
      const items = await listLogs({
        tenant_id: tenantId,
        vessel_uuid: row?.vessel_uuid || undefined,
        from: range.from || "",
        to: range.to || "",
      });
      setRows(items || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tenantId, row?.vessel_uuid, range.from, range.to]);

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={row?.vessel_name ? "Offline Key Activity" : "Overall Offline Key Activity"}
      subtitle={
        row?.vessel_name
          ? `Last actions for ${row.vessel_name}`
          : "Tenant-wide offline key activity"
      }
      width={1100}
      footer={
        <div className="w-full flex justify-end">
          <Button
            type="button"
            variant="outline"
            className="rounded-none"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      }
    >
      <div className="p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between">
          <div className="w-full md:w-[260px]">
            <SmartDatePicker
              mode="range"
              value={range}
              onChange={(v) => setRange(v as DateRangeValue)}
              border
              placeholder="Select range"
            />
          </div>

          <div className="text-[11px] text-muted-foreground">
            {loading ? "Loading logs…" : `Showing ${rows.length} logs`}
          </div>
        </div>

        <div className="border rounded-none overflow-hidden bg-[hsl(var(--card))]">
          <div className="overflow-auto">
            <table className="w-full text-xs border-collapse">
              <thead className="bg-[hsl(var(--card))] sticky top-0 z-10">
                <tr className="border-b">
                  {!row ? (
                    <th className="text-left font-semibold p-2 min-w-[180px]">Tenant</th>
                  ) : null}
                  {!row ? (
                    <th className="text-left font-semibold p-2 min-w-[180px]">Vessel</th>
                  ) : null}
                  <th className="text-left font-semibold p-2 min-w-[120px]">Action</th>
                  <th className="text-left font-semibold p-2 min-w-[260px]">Remarks</th>
                  <th className="text-left font-semibold p-2 min-w-[160px]">By</th>
                  <th className="text-left font-semibold p-2 min-w-[200px]">At</th>
                </tr>
              </thead>

              <tbody>
                {!loading && rows.length === 0 ? (
                  <tr>
                    <td
                      className="p-3 text-muted-foreground"
                      colSpan={row ? 4 : 6}
                    >
                      No activity found.
                    </td>
                  </tr>
                ) : null}

                {rows.map((r) => (
                  <tr
                    key={r.log_uuid}
                    className="border-b hover:bg-[hsl(var(--accent))]/20"
                  >
                    {!row ? (
                      <td className="p-2 align-top">{r.tenant_name || "—"}</td>
                    ) : null}
                    {!row ? (
                      <td className="p-2 align-top">{r.vessel_name || "—"}</td>
                    ) : null}
                    <td className="p-2 align-top">{r.action || "—"}</td>
                    <td className="p-2 align-top whitespace-pre-wrap break-words">
                      {r.remarks || "—"}
                    </td>
                    <td className="p-2 align-top">
                      {r.created_by_name || (r.created_by ? String(r.created_by) : "—")}
                    </td>
                    <td className="p-2 align-top">{fmt(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SmartDrawer>
  );
}