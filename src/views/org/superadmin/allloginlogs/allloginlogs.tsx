// src/views/org/superadmin/allloginlogs/allloginlogs.tsx

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, TimerReset, Clock, X } from "lucide-react";
import { format } from "date-fns";
import IconButton from "@/compos/other/IconButton";

import ResponsiveDataTable, {
  type RdtColumn,
} from "@/compos/other/ResponsiveDataTable";

import SmartDatePicker from "@/compos/other/SmartDatePicker";
import SmartSelect from "@/compos/other/SmartSelect";
import AnimateButton from "@/compos/other/AnimateButton";
import { useAppTheme } from "@/hooks/useAppTheme";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { fetchAllLoginLogs } from "./allloginlogs.api";
import type { AllLoginLogRow } from "./allloginlogs.types";

export default function AllLoginLogsPage() {
  const { theme } = useAppTheme();

  const today = new Date().toISOString().slice(0, 10);

  const [rows, setRows] = useState<AllLoginLogRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    limit: 50,
  });

  const [search, setSearch] = useState("");
  const [orgName, setOrgName] = useState("");
  const [status, setStatus] = useState("");
  const [loginType, setLoginType] = useState("");

  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>({
    from: today,
    to: today,
  });

  const [slotRow, setSlotRow] = useState<AllLoginLogRow | null>(null);

  const parseSlots = (raw: string) => {
    try {
      const arr = JSON.parse(raw || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const fmtSlotTime = (v: string) => {
    if (!v) return "—";
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return "—";
    return format(d, "dd MMM yyyy HH:mm");
  };

  const load = useCallback(async () => {
    try {
      setLoading(true);

      const data = await fetchAllLoginLogs({
        page,
        limit: pagination.limit,
        from_date: dateRange.from || "",
        to_date: dateRange.to || "",
        status,
        login_type: loginType,
        search,
        org_name: orgName,
      });

      setRows(Array.isArray(data?.items) ? data.items : []);

      setPagination({
        total: Number(data?.pagination?.total || 0),
        pages: Number(data?.pagination?.pages || 0),
        limit: Number(data?.pagination?.limit || 50),
      });
    } finally {
      setLoading(false);
    }
  }, [
    page,
    pagination.limit,
    dateRange.from,
    dateRange.to,
    status,
    loginType,
    search,
    orgName,
  ]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return;

    const t = window.setInterval(() => {
      load();
    }, 10_000);

    return () => window.clearInterval(t);
  }, [autoRefresh, load]);

  const columns = useMemo<RdtColumn<AllLoginLogRow>[]>(() => {
    return [
      {
        key: "org",
        header: "Organisation",
        label: "Organisation",
        kind: "twoLine",
        primary: (r) => r.org_name || "—",
        secondary: [(r) => r.tenant_id || ""],
      },
      {
        key: "user",
        header: "User",
        label: "User",
        kind: "twoLine",
        primary: (r) => r.display_name || "—",
        secondary: [(r) => r.email],
      },
      {
        key: "login_type",
        header: "Login Type",
        label: "Login Type",
        kind: "custom",
        render: (r) => <span className="uppercase">{r.login_type || "—"}</span>,
        sortOptions: [{ label: "Login Type", value: (r) => r.login_type }],
      },
      {
        key: "status",
        header: "Status",
        label: "Status",
        kind: "statusPill",
        value: (r) => r.status,
        remark: (r) => r.failure_reason,
        tone: (v) => {
          const s = String(v || "").toLowerCase();
          if (s === "success") {
            return "border-green-500 text-green-700 bg-green-50";
          }
          return "border-red-500 text-red-700 bg-red-50";
        },
      },
      {
        key: "ip",
        header: "IP Address",
        label: "IP Address",
        kind: "custom",
        render: (r) => (
          <div className="font-mono text-[11px]">{r.ip_address || "—"}</div>
        ),
      },
      {
        key: "activity",
        header: "Last Activity",
        label: "Last Activity",
        kind: "twoLine",
        primary: (r) => r.activity_page || "—",
        secondary: [(r) => r.activity_at || ""],
        primaryClassName: "max-w-[320px] truncate font-mono text-[11px]",
      },
      {
        key: "total_active_time",
        header: "Active Time",
        label: "Active Time",
        kind: "custom",
        render: (r) => (
          <div className="font-semibold">{r.total_active_time || "0:00"}</div>
        ),
      },
      {
        key: "slots",
        header: "Slots",
        label: "Slots",
        kind: "custom",
        render: (r) => (
          <IconButton
            title="View active slots"
            onClick={() => setSlotRow(r)}
            disabled={!r.active_slots || r.active_slots === "[]"}
          >
            <Clock className="h-4 w-4" />
          </IconButton>
        ),
      },
      {
        key: "created_at",
        header: "Login Time",
        label: "Login Time",
        kind: "custom",
        render: (r) => <div>{r.created_at || "—"}</div>,
      },
    ];
  }, []);

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      <div className="border bg-[hsl(var(--card))] p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-row flex-wrap gap-2 items-center">
          <div className="w-[240px]">
            <Input
              placeholder="Search user / email / ip / page..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 rounded-none"
            />
          </div>

          <div className="w-[220px]">
            <Input
              placeholder="Filter organisation..."
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="h-8 rounded-none"
            />
          </div>

          <div className="w-[220px]">
            <SmartDatePicker
              mode="range"
              value={dateRange}
              border
              maxRangeDays={7}
              placeholder="Select max 7 days"
              onChange={(v) => {
                if (typeof v === "string") return;
                setDateRange({ from: v?.from || "", to: v?.to || "" });
              }}
            />
          </div>

          <div className="w-[160px]">
            <SmartSelect
              type="single"
              border
              value={status}
              placeholder="Status"
              onChange={(v) => setStatus(String(v || ""))}
              options={[
                { label: "All", value: "" },
                { label: "Success", value: "success" },
                { label: "Failed", value: "failed" },
              ]}
            />
          </div>

          <div className="w-[160px]">
            <SmartSelect
              type="single"
              border
              value={loginType}
              placeholder="Login Type"
              onChange={(v) => setLoginType(String(v || ""))}
              options={[
                { label: "All", value: "" },
                { label: "Password", value: "password" },
                { label: "OTP", value: "otp" },
              ]}
            />
          </div>

          <Button
            className="h-8 rounded-none"
            onClick={() => {
              setPage(1);
              load();
            }}
          >
            Apply
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-8 rounded-none"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>

          <AnimateButton
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
            showText
            label="10s Auto"
            iconOn={TimerReset}
            iconOff={TimerReset}
            titleOn="Auto refresh ON"
            titleOff="Auto refresh OFF"
          />
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveDataTable<AllLoginLogRow>
          rows={rows}
          columns={columns}
          rowKey={(_, i) => String(i)}
          showSerial
          stickyHeader
          emptyText={loading ? "Loading..." : "No login logs found"}
        />
      </div>

      <div className="border bg-[hsl(var(--card))] p-2 flex items-center justify-between text-xs">
        <div>Total : {pagination.total}</div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-7 rounded-none"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </Button>

          <div>
            Page {page} / {pagination.pages || 1}
          </div>

          <Button
            variant="outline"
            className="h-7 rounded-none"
            disabled={page >= pagination.pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      {slotRow && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-[680px] max-h-[80vh] overflow-hidden border bg-[hsl(var(--card))] shadow-lg">
            <div className="p-3 border-b flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Active Time Slots</div>
                <div className="text-xs text-muted-foreground">
                  {slotRow.org_name || "—"} • {slotRow.display_name || "—"} •{" "}
                  {slotRow.email}
                </div>
              </div>

              <IconButton title="Close" onClick={() => setSlotRow(null)}>
                <X className="h-4 w-4" />
              </IconButton>
            </div>

            <div className="p-3 overflow-auto max-h-[60vh]">
              {parseSlots(slotRow.active_slots).length ? (
                <div className="space-y-2">
                  {parseSlots(slotRow.active_slots).map((s: any, i: number) => (
                    <div
                      key={i}
                      className="border p-2 text-xs flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold">Slot {i + 1}</div>
                        <div className="text-muted-foreground">
                          {fmtSlotTime(s.from)} → {fmtSlotTime(s.to)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">
                  No active slots found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
