// src/views/org/superadmin/vms/tabs/keys/VmsKeysTab.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import SearchInput from "@/compos/other/SearchInput";
import SmartSelect from "@/compos/other/SmartSelect";
import StatusChips from "@/compos/other/StatusChips";
import { toast } from "react-toastify";
import { listGrid, listTenants } from "./keys.api";
import type {
  VmsKeyGridRow,
  VmsKeyStatusFilter,
  VmsTenantOption,
} from "./keys.types";
import VmsKeysGrid from "./VmsKeysGrid";
import VmsKeyFormDrawer from "./VmsKeyFormDrawer";
import VmsKeyLogsDrawer from "./VmsKeyLogsDrawer";

const STATUS_ITEMS: readonly VmsKeyStatusFilter[] = [
  "ALL",
  "ACTIVE",
  "EXPIRING",
  "EXPIRED",
  "REVOKED",
  "BLOCKED",
  "NA",
] as const;

export default function VmsKeysTab() {
  const [tenantItems, setTenantItems] = useState<VmsTenantOption[]>([]);
  const [tenantId, setTenantId] = useState("");
  const [status, setStatus] = useState<VmsKeyStatusFilter>("ALL");
  const [search, setSearch] = useState("");

  const [rows, setRows] = useState<VmsKeyGridRow[]>([]);
  const [selected, setSelected] = useState<VmsKeyGridRow | null>(null);
  const [loading, setLoading] = useState(false);
  const reqSeq = useRef(0);

  const [drawerMode, setDrawerMode] = useState<
    "create" | "renew" | "terminate" | "view" | null
  >(null);
  const [logsOpen, setLogsOpen] = useState(false);
  const [overallLogsOpen, setOverallLogsOpen] = useState(false);

  const tenantOptions = useMemo(
    () =>
      (tenantItems || []).map((t) => ({
        label: `${t.name} (${t.tenant_id})`,
        value: t.tenant_id,
      })),
    [tenantItems],
  );

  const loadGrid = async (targetTenantId = tenantId) => {
    if (!targetTenantId) {
      setRows([]);
      return;
    }

    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const items = await listGrid({
        tenant_id: targetTenantId,
        status,
        search,
      });

      if (seq !== reqSeq.current) return;

      const nextRows = items || [];
      setRows(nextRows);
      setSelected((prev) => {
        if (!prev) return null;
        return nextRows.find((x) => x.vessel_uuid === prev.vessel_uuid) || null;
      });
    } catch (e: any) {
      if (seq !== reqSeq.current) return;
      toast.error(e?.message || "Failed to load vessels.");
      setRows([]);
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  const loadTenants = async () => {
    try {
      const items = await listTenants();
      const nextItems = items || [];
      setTenantItems(nextItems);

      const firstTenantId = String(nextItems?.[0]?.tenant_id || "").trim();

      if (!tenantId && firstTenantId) {
        setTenantId(firstTenantId);
        await loadGrid(firstTenantId);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to load tenants.");
    }
  };

  useEffect(() => {
    loadTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!tenantId) return;
    loadGrid(tenantId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, status]);

  useEffect(() => {
    if (!tenantId) return;

    const t = window.setTimeout(() => {
      loadGrid(tenantId);
    }, 300);

    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, tenantId]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col gap-2">
        <div className="flex flex-row w-full gap-2">
          <div className="flex-1 flex-row justify-start gap-2">
            <div className="w-[250px]">
              <SmartSelect
                type="single"
                value={tenantId}
                options={tenantOptions}
                border
                placeholder="Select tenant..."
                onChange={(v) => {
                  setTenantId(String(v || ""));
                  setSelected(null);
                }}
              />
            </div>
          </div>
          <div className="">
            <StatusChips<VmsKeyStatusFilter>
              items={STATUS_ITEMS}
              value={status}
              onChange={setStatus}
              layout="auto"
              fixedChipWidth="110px"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              className="btn-pressable border px-3 h-[28px] text-[11px] whitespace-nowrap"
              onClick={() => setOverallLogsOpen(true)}
              disabled={!tenantId}
            >
              Overall Activity
            </button>
          </div>
          <div>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search vessel / code / IMO..."
            />
          </div>
          <div className="text-[11px] flex items-center text-muted-foreground">
            {loading ? "Loading…" : ` ${rows.length}`}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <VmsKeysGrid
          rows={rows}
          selectedRow={selected}
          onSelectRow={setSelected}
          onCreate={(r) => {
            setSelected(r);
            setDrawerMode("create");
          }}
          onRenew={(r) => {
            setSelected(r);
            setDrawerMode("renew");
          }}
          onTerminate={(r) => {
            setSelected(r);
            setDrawerMode("terminate");
          }}
          onView={(r) => {
            setSelected(r);
            setDrawerMode("view");
          }}
          onLogs={(r) => {
            setSelected(r);
            setLogsOpen(true);
          }}
        />
      </div>

      <VmsKeyFormDrawer
        open={!!drawerMode}
        onOpenChange={(v) => !v && setDrawerMode(null)}
        mode={(drawerMode || "view") as any}
        row={selected}
        tenantId={tenantId}
        onSaved={() => loadGrid(tenantId)}
      />

      <VmsKeyLogsDrawer
        open={logsOpen}
        onOpenChange={setLogsOpen}
        tenantId={tenantId}
        row={selected}
      />

      <VmsKeyLogsDrawer
        open={overallLogsOpen}
        onOpenChange={setOverallLogsOpen}
        tenantId={tenantId}
        row={null}
      />
    </div>
  );
}
