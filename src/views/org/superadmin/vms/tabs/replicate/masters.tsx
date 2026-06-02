// src/views/org/superadmin/vms/tabs/replicate/masters.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import SmartSelect from "@/compos/other/SmartSelect";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import FieldShell from "@/compos/DynamicForms/FieldShell";

const API_PREFIX = "/org/superadmin/replicate";

type ReplicateTenantOption = {
  tenant_uuid: string;
  name: string;
};

type ReplicateMastersResponse = {
  source_tenant_uuid: string;
  target_tenant_uuid: string;
  group_ids: string[];
  defs_count: number;
  source_items_count: number;
  inserted_count: number;
  skipped_count: number;
};

async function getRaw<T>(url: string) {
  try {
    const res = await reactHttp.get(url);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

async function postRaw<T>(url: string, data?: any) {
  try {
    const res = await reactHttp.post(url, data);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

async function listReplicateTenants(): Promise<ReplicateTenantOption[]> {
  const r = await getRaw<{ items: ReplicateTenantOption[] }>(
    `${API_PREFIX}/tenants`,
  );
  return r?.items || [];
}

async function replicateMasters(payload: {
  source_tenant_uuid: string;
  target_tenant_uuid: string;
  group_ids: string[];
}): Promise<ReplicateMastersResponse> {
  const r = await postRaw<ReplicateMastersResponse>(
    `${API_PREFIX}/masters`,
    payload,
  );
  return r;
}

export default function MastersReplicate() {
  const [tenants, setTenants] = useState<ReplicateTenantOption[]>([]);
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [groups, setGroups] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const tenantOptions = useMemo(
    () => tenants.map((t) => ({ label: t.name, value: t.tenant_uuid })),
    [tenants],
  );

  const groupOptions = useMemo(
    () => [
      { label: "Core", value: "core" },
      { label: "Org", value: "org" },
      { label: "Finance", value: "finance" },
      { label: "Proc", value: "proc" },
      { label: "Inventory", value: "inv" },
      { label: "VMS", value: "vms" },
      { label: "DMS", value: "dms" },
    ],
    [],
  );

  useEffect(() => {
    listReplicateTenants()
      .then((items) => setTenants(items || []))
      .catch((e: any) => toast.error(e?.message || "Failed to load tenants"));
  }, []);

  const onReplicate = async () => {
    if (!source || !target || groups.length === 0) {
      toast.error("Select source tenant, target tenant and group");
      return;
    }

    if (source === target) {
      toast.error("Source and target tenant cannot be same");
      return;
    }

    try {
      setLoading(true);

      const res = await replicateMasters({
        source_tenant_uuid: source,
        target_tenant_uuid: target,
        group_ids: groups,
      });

      toast.success(
        `Replicated: ${res.inserted_count} inserted, ${res.skipped_count} skipped`,
      );
    } catch (e: any) {
      toast.error(e?.message || "Replication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full border bg-[hsl(var(--card))]">
      <div className="border-b px-3 py-2">
        <h2 className="text-sm font-semibold">Dropdown Master's Replication</h2>
        <p className="text-xs text-muted-foreground">
          Copy selected master groups from one tenant to another. Existing
          target values will be skipped.
        </p>
      </div>

      <div className="p-3 flex flex-row gap-3">
        <FieldShell label="Source Tenant">
          <SmartSelect
            type="single"
            value={source}
            options={tenantOptions}
            placeholder="Select source"
            onChange={(v) => {
              setSource(String(v || ""));
              if (String(v || "") === target) setTarget("");
            }}
            
          />
        </FieldShell>

        <FieldShell label="Target Tenant">
          <SmartSelect
            type="single"
            value={target}
            options={tenantOptions.filter((x) => x.value !== source)}
            placeholder="Select target"
            onChange={(v) => setTarget(String(v || ""))}
            
          />
        </FieldShell>

        <FieldShell label="Master Groups">
          <SmartSelect
            type="multi"
            value={groups}
            options={groupOptions}
            placeholder="Select groups"
            onChange={(v) => setGroups(Array.isArray(v) ? v : [])}
            
          />
        </FieldShell>

        <div className="flex justify-end">
          <Button
            type="button"
            className="rounded-none h-full"
            disabled={loading}
            onClick={onReplicate}
          >
            {loading ? "Replicating..." : "Replicate"}
          </Button>
        </div>
      </div>
    </div>
  );
}
