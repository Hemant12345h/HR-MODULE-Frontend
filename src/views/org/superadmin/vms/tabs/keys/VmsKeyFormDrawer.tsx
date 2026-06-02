// src/views/org/superadmin/vms/tabs/keys/VmsKeyFormDrawer.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import SmartDrawer from "@/compos/other/SmartDrawer";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { createKey, renewKey, terminateKey, getKeyDetail } from "./keys.api";
import type { VmsKeyGridRow } from "./keys.types";

type Mode = "create" | "renew" | "terminate" | "view";

function toStr(v: any) {
  return String(v ?? "");
}

function ymd(v?: string | null) {
  const s = String(v || "").trim();
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function VmsKeyFormDrawer({
  open,
  onOpenChange,
  mode,
  row,
  tenantId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: Mode;
  row: VmsKeyGridRow | null;
  tenantId: string;
  onSaved?: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    if (!open || !row) return;

    setForm({
      vessel_name: row.vessel_name || "",
      imo: row.imo || "",
      customer_name: row.customer_name || "",
      expires_at: ymd(row.expires_at),
      remarks: row.remarks || "",
      offline_key: row.offline_key || "",
      license_status: row.license_status || "",
      activation_status: row.activation_status || "",
      activated_at: row.activated_at || "",
      last_seen_at: row.last_seen_at || "",
      public_key_pem: "",
    });

    if (mode === "view" && row.offline_key_uuid) {
      setLoadingDetail(true);
      getKeyDetail(tenantId, row.offline_key_uuid)
        .then((d) => {
          setForm((p) => ({
            ...p,
            offline_key: d.offline_key || "",
            license_status: d.license_status || "",
            activation_status: d.activation_status || "",
            expires_at: ymd(d.expires_at),
            remarks: d.remarks || "",
            activated_at: d.activated_at || "",
            last_seen_at: d.last_seen_at || "",
          }));
        })
        .catch((e: any) => toast.error(e?.message || "Failed to load key details."))
        .finally(() => setLoadingDetail(false));
    }
  }, [open, row, mode, tenantId]);

  const title =
    mode === "create"
      ? "Create Offline Key"
      : mode === "renew"
      ? "Renew Offline Key"
      : mode === "terminate"
      ? "Terminate Offline Key"
      : "View Offline Key";

  const subtitle =
    mode === "create"
      ? "Create a fresh key for this vessel."
      : mode === "renew"
      ? "Extend expiry for the selected key."
      : mode === "terminate"
      ? "Revoke the selected key."
      : "Read-only key details.";

  const readonly = mode === "view";

  const fields = useMemo<DynamicField[]>(() => {
    const base: DynamicField[] = [
      { type: "header", name: "h1", label: "Vessel", col: 12 },
      {
        name: "vessel_name",
        label: "Vessel Name",
        type: "text",
        col: 4,
        value: toStr(form.vessel_name),
        readonly: true as any,
      },
      {
        name: "imo",
        label: "IMO",
        type: "text",
        col: 4,
        value: toStr(form.imo),
        readonly: true as any,
      },
      {
        name: "customer_name",
        label: "Customer",
        type: "text",
        col: 4,
        value: toStr(form.customer_name),
        readonly: true as any,
      },
    ];

    if (mode !== "create") {
      base.push(
        {
          name: "offline_key",
          label: "Offline Key",
          type: "text",
          col: 6,
          value: toStr(form.offline_key),
          readonly: true as any,
        },
        {
          name: "license_status",
          label: "License Status",
          type: "text",
          col: 3,
          value: toStr(form.license_status),
          readonly: true as any,
        },
        {
          name: "activation_status",
          label: "Activation Status",
          type: "text",
          col: 3,
          value: toStr(form.activation_status),
          readonly: true as any,
        },
      );
    }

    if (mode === "view") {
      base.push(
        {
          name: "activated_at",
          label: "Activated At",
          type: "text",
          col: 6,
          value: toStr(form.activated_at),
          readonly: true as any,
        },
        {
          name: "last_seen_at",
          label: "Last Seen At",
          type: "text",
          col: 6,
          value: toStr(form.last_seen_at),
          readonly: true as any,
        },
        {
          name: "expires_at",
          label: "Expiry Date",
          type: "date",
          col: 6,
          value: toStr(form.expires_at),
          readonly: true as any,
        },
        {
          name: "remarks",
          label: "Remarks",
          type: "textarea",
          col: 12,
          value: toStr(form.remarks),
          readonly: true as any,
        },
      );
    } else {
      base.push({
        name: "expires_at",
        label: "Expiry Date",
        type: "date",
        col: 6,
        value: toStr(form.expires_at),
        readonly: readonly as any,
      });

      base.push({
        name: "remarks",
        label: "Remarks",
        type: "textarea",
        col: 12,
        value: toStr(form.remarks),
        readonly: readonly as any,
      });
    }

    return base;
  }, [form, mode, readonly]);

  const onChange = (name: string, value: FieldValue) => {
    setForm((p) => ({ ...p, [name]: value }));
  };

  const save = async () => {
    if (!row || !tenantId) return;

    try {
      setSaving(true);

      if (mode === "create") {
        if (!toStr(form.expires_at)) {
          toast.error("Expiry date required.");
          return;
        }
        await createKey({
          tenant_id: tenantId,
          vessel_uuid: row.vessel_uuid,
          expires_at: toStr(form.expires_at),
          remarks: toStr(form.remarks).trim() || null,
          public_key_pem: "", // always blank from UI
        });
        toast.success("Offline key created.");
      } else if (mode === "renew") {
        if (!row.offline_key_uuid) {
          toast.error("No existing key selected.");
          return;
        }
        if (!toStr(form.expires_at)) {
          toast.error("Expiry date required.");
          return;
        }
        await renewKey(row.offline_key_uuid, {
          tenant_id: tenantId,
          expires_at: toStr(form.expires_at),
          remarks: toStr(form.remarks).trim() || null,
        });
        toast.success("Offline key renewed.");
      } else if (mode === "terminate") {
        if (!row.offline_key_uuid) {
          toast.error("No existing key selected.");
          return;
        }
        await terminateKey(row.offline_key_uuid, {
          tenant_id: tenantId,
          remarks: toStr(form.remarks).trim() || "Offline key terminated",
        });
        toast.success("Offline key terminated.");
      }

      await onSaved?.();
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Action failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      subtitle={subtitle}
      width={880}
      footer={
        mode === "view" ? (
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
        ) : (
          <div className="w-full flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-none"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-none"
              onClick={save}
              disabled={saving}
            >
              {saving ? "Saving…" : mode === "terminate" ? "Terminate" : "Save"}
            </Button>
          </div>
        )
      }
    >
      <div className="p-4">
        {loadingDetail ? (
          <div className="text-xs text-muted-foreground mb-3">
            Loading key details…
          </div>
        ) : null}
        <DynamicForm layout={12} fields={fields} onChange={onChange} />
      </div>
    </SmartDrawer>
  );
}