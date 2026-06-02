// src/views/org/superadmin/vms/tabs/replicate/maintenancejobs.tsx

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

type ReplicateJobsResponse = {
  source_tenant_uuid: string;
  target_tenant_uuid: string;
  source_count: number;
  inserted_count: number;
  skipped_count: number;
  details_upserted_count: number;
  spares_inserted_count: number;
  forms_inserted_count: number;
  attachments_inserted_count: number;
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

async function replicateMaintenanceJobs(payload: {
  source_tenant_uuid: string;
  target_tenant_uuid: string;
}): Promise<ReplicateJobsResponse> {
  return await postRaw<ReplicateJobsResponse>(
    `${API_PREFIX}/maintenance-jobs`,
    payload,
  );
}

export default function MaintenanceJobsReplicate() {
  const [tenants, setTenants] = useState<ReplicateTenantOption[]>([]);
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);

  const tenantOptions = useMemo(
    () => tenants.map((t) => ({ label: t.name, value: t.tenant_uuid })),
    [tenants],
  );

  useEffect(() => {
    listReplicateTenants()
      .then((items) => setTenants(items || []))
      .catch((e: any) => toast.error(e?.message || "Failed to load tenants"));
  }, []);

  const onReplicate = async () => {
    if (!source || !target) return toast.error("Select source tenant and target tenant");
    if (source === target) return toast.error("Source and target tenant cannot be same");

    try {
      setLoading(true);
      const res = await replicateMaintenanceJobs({
        source_tenant_uuid: source,
        target_tenant_uuid: target,
      });

      toast.success(
        `Jobs replicated: ${res.inserted_count} inserted, ${res.skipped_count} skipped`,
      );
    } catch (e: any) {
      toast.error(e?.message || "Maintenance jobs replication failed", {
        autoClose: 9000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full border bg-[hsl(var(--card))]">
      <div className="border-b px-3 py-2">
        <h2 className="text-sm font-semibold">Maintenance Jobs Replication</h2>
        <p className="text-xs text-muted-foreground">
          Copy PMS jobs, details, spares links, forms and attachment metadata.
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