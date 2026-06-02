// erp-frontend/src/views/org/users/permissions/roles/RoleFormDrawer.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import SmartDrawer from "@/compos/other/SmartDrawer";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { http, unwrap, apiErrMsg } from "@/api/http";

/* =========================================================
   TYPES (kept INSIDE this file)
========================================================= */

export type RoleStatus = "active" | "inactive";

// ✅ one type used by grid + drawer
export type RoleView = {
  uid: string; // maps to backend role_uuid
  role_name: string;

  // ✅ used by /roles-summary
  total_users: number; // maps from users_count
  created_at?: string;
  updated_at?: string;
  created_by_name?: string;
  updated_by_name?: string;

  // ✅ used by /roles endpoints (optional but handy)
  status?: RoleStatus;
  role_code?: string | null;
  description?: string | null;
};

/* =========================================================
   API (kept INSIDE this file)
========================================================= */

const API_PREFIX = "/org";

// --- backend /roles response shape
type RoleApi = {
  role_uuid: string;
  role_name: string;
  role_code?: string | null;
  description?: string | null;
  status: RoleStatus;
  created_at?: string;
  updated_at?: string;
};

function mapRoleFromApi(x: RoleApi): RoleView {
  return {
    uid: x.role_uuid,
    role_name: x.role_name,
    status: x.status,
    role_code: x.role_code ?? null,
    description: x.description ?? null,
    total_users: 0,
    created_at: x.created_at,
    updated_at: x.updated_at,
  };
}

export async function createRole(payload: { role_name: string; status: RoleStatus }) {
  try {
    const res = await http.post(`${API_PREFIX}/roles`, payload);
    const data = unwrap<RoleApi>(res as any);
    return mapRoleFromApi(data);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function updateRole(roleUUID: string, payload: { role_name?: string; status?: RoleStatus }) {
  try {
    const res = await http.put(`${API_PREFIX}/roles/${encodeURIComponent(roleUUID)}`, payload);
    const data = unwrap<RoleApi>(res as any);
    return mapRoleFromApi(data);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function deleteRole(roleUUID: string): Promise<void> {
  try {
    const res = await http.delete(`${API_PREFIX}/roles/${encodeURIComponent(roleUUID)}`);
    unwrap<{ ok: true }>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* =========================================================
   UI
========================================================= */

function emptyRole(): RoleView {
  return { uid: "", role_name: "", status: "active", total_users: 0 };
}

function asStatus(v: any): RoleStatus {
  return String(v) === "inactive" ? "inactive" : "active";
}

export default function RoleFormDrawer({
  open,
  onOpenChange,
  mode,
  role,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "new" | "edit";
  role: RoleView | null;
  onSaved: (saved: RoleView) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<RoleView>(() => (role ? { ...role } : emptyRole()));

  useEffect(() => {
    if (!open) return;
    if (mode === "new") setForm(emptyRole());
    else setForm(role ? { ...role } : emptyRole());
  }, [open, mode, role]);

  const fields: DynamicField[] = useMemo(
    () => [
      { type: "header", name: "h1", label: mode === "edit" ? "Update Role" : "Create Role", col: 12 },
      {
        name: "role_name",
        label: "Role Name",
        type: "text",
        col: 8,
        value: (form.role_name || "") as any,
        required: true,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        col: 4,
        value: (form.status || "active") as any,
        options: [
          { label: "Activate", value: "active" },
          { label: "Deactivate", value: "inactive" },
        ],
        required: true,
      },
      ...(mode === "edit"
        ? ([{ name: "__uid", label: "Role UUID", type: "text", col: 12, value: form.uid || "", readonly: true as any }] as DynamicField[])
        : []),
    ],
    [form, mode]
  );

  const onChange = (name: string, value: FieldValue) => {
    if (name === "role_name") setForm((p) => ({ ...p, role_name: String(value ?? "") }));
    if (name === "status") setForm((p) => ({ ...p, status: asStatus(value) }));
  };

  const save = async () => {
    const roleName = String(form.role_name || "").trim();
    if (!roleName) return toast.error("Role name is required.");

    try {
      setSaving(true);

      const saved =
        mode === "edit"
          ? await updateRole(String(form.uid || "").trim(), { role_name: roleName, status: asStatus(form.status) })
          : await createRole({ role_name: roleName, status: asStatus(form.status) });

      toast.success(mode === "edit" ? "Role updated." : "Role created.");

      // keep summary fields stable for grid
      const merged: RoleView = {
        ...form,
        ...saved,
        uid: saved.uid || form.uid,
        total_users: form.total_users ?? 0,
        created_by_name: form.created_by_name,
        updated_by_name: form.updated_by_name,
      };

      onSaved(merged);
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save role.");
    } finally {
      setSaving(false);
    }
  };

  const canSave = !saving && String(form.role_name || "").trim().length > 0;

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "edit" ? "Edit Role" : "Add Role"}
      subtitle={mode === "edit" ? "Update role name/status." : "Create a new role."}
      width={720}
      footer={
        <div className="flex justify-end gap-2 w-full">
          <Button variant="outline" className="rounded-none btn-pressable" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button className="rounded-none btn-pressable" onClick={save} disabled={!canSave}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      }
    >
      <div className="p-3">
        <Card className="rounded-none border p-3">
          <DynamicForm fields={fields} onChange={onChange} layout={12} />
        </Card>
      </div>
    </SmartDrawer>
  );
}
