// erp-frontend/src/views/org/users/users/forms/UserForm.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { UserCreateRequest, UserUpdateRequest, UserView, UserStatus } from "../users.types";

export const formMeta = {
  title: "User",
  subtitle: "Create / update user (invite based). Email must be unique.",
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
async function post<T>(url: string, data?: any) {
  try {
    const res = await http.post(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function put<T>(url: string, data?: any) {
  try {
    const res = await http.put(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- helpers ---------------- */

function normEmail(v: any) {
  return String(v ?? "").trim().toLowerCase();
}

function looksLikeDupEmail(msg: string) {
  const s = (msg || "").toLowerCase();
  return (
    s.includes("users_email_key") ||
    s.includes("duplicate key") ||
    s.includes("already exists") ||
    (s.includes("email") && s.includes("unique"))
  );
}

function toStrArr(v: any): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => String(x || "").trim()).filter(Boolean);
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function fmtDDMMMYYYYHHmm(v: any) {
  const s = String(v ?? "").trim();
  if (!s) return "—";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "—";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${pad2(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

type UserFormState = UserView & {
  role_uuids: string[];
  bu_uuids: string[];
};

type RolePickOption = {
  role_uuid: string;
  role_name: string;
  selected: number; // 1/0
};

function emptyForm(): UserFormState {
  return {
    uid: "",
    user_id: 0,
    email: "",
    email_verified: false,
    display_name: "",
    avatar_file_id: "",
    status: "active",
    role_uuids: [],
    bu_uuids: [],
  } as any;
}

function rowToForm(row?: UserView | null): UserFormState {
  if (!row) return emptyForm();
  return {
    uid: String((row as any).uid || ""),
    user_id: Number((row as any).user_id ?? 0),
    email: String((row as any).email ?? ""),
    email_verified: !!((row as any).email_verified ?? false),
    display_name: (row as any).display_name ?? "",
    avatar_file_id: (row as any).avatar_file_id ?? "",
    status: ((row as any).status ?? "active") as UserStatus,
    tenant_id: (row as any).tenant_id,
    created_at: (row as any).created_at,
    updated_at: (row as any).updated_at,

    role_uuids: Array.isArray((row as any).role_uuids) ? (row as any).role_uuids : [],
    bu_uuids: Array.isArray((row as any).bu_uuids) ? (row as any).bu_uuids : [],
  } as any;
}

/* ---------------- local APIs ---------------- */

async function getUser(uid: string): Promise<UserView> {
  return get<UserView>(`${API_PREFIX}/users/${encodeURIComponent(uid)}`);
}

async function createUser(payload: UserCreateRequest): Promise<UserView> {
  return post<UserView>(`${API_PREFIX}/users`, payload);
}

async function updateUser(uid: string, payload: UserUpdateRequest): Promise<UserView> {
  return put<UserView>(`${API_PREFIX}/users/${encodeURIComponent(uid)}`, payload);
}

async function getRoleOptions(uid?: string): Promise<RolePickOption[]> {
  const qs = uid ? `?uid=${encodeURIComponent(uid)}` : "";
  return get<RolePickOption[]>(`${API_PREFIX}/users/role-options${qs}`);
}

/* ---------------- component ---------------- */

export default function UserForm({
  row,
  action = "new",
  onClose,
}: {
  row?: UserView | null;
  action?: "new" | "edit";
  onClose?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [rolesLoading, setRolesLoading] = useState(false);

  const [form, setForm] = useState<UserFormState>(() => rowToForm(row));
  const [roleOptions, setRoleOptions] = useState<RolePickOption[]>([]);

  const toasted = useRef<Record<string, boolean>>({});
  const rolesTouched = useRef(false);
  const busTouched = useRef(false);

  const toastOnce = (key: string, msg: string) => {
    if (toasted.current[key]) return;
    toasted.current[key] = true;
    toast.error(msg);
  };

  useEffect(() => {
    rolesTouched.current = false;
    busTouched.current = false;

    if (action === "new") {
      setForm(emptyForm());
      return;
    }
    setForm(rowToForm(row));
  }, [row, action]);

  useEffect(() => {
    let alive = true;

    const run = async () => {
      try {
        setRolesLoading(true);

        const uid = action === "edit" ? String(row?.uid || form.uid || "").trim() : "";
        const opts = await getRoleOptions(uid || undefined);
        if (!alive) return;

        setRoleOptions(Array.isArray(opts) ? opts : []);

        if (!rolesTouched.current && uid) {
          const selected = (opts || [])
            .filter((x) => Number(x.selected) === 1)
            .map((x) => String(x.role_uuid || "").trim())
            .filter(Boolean);

          setForm((p) => ({ ...p, role_uuids: selected }));
        }
      } catch (e: any) {
        if (!alive) return;
        toast.error(e?.message || "Failed to load roles.");
        setRoleOptions([]);
      } finally {
        if (alive) setRolesLoading(false);
      }
    };

    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, row?.uid]);

  useEffect(() => {
    const run = async () => {
      if (action !== "edit") return;
      const uid = String(row?.uid || form.uid || "").trim();
      if (!uid) return;

      try {
        setLoading(true);
        const fresh = await getUser(uid);

        setForm((prev) => {
          const next = rowToForm(fresh);
          if (rolesTouched.current) next.role_uuids = prev.role_uuids || [];
          if (busTouched.current) next.bu_uuids = prev.bu_uuids || [];
          return next;
        });
      } catch (e: any) {
        toast.error(e?.message || "Failed to load user.");
      } finally {
        setLoading(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, row?.uid]);

  const canSave =
    !loading &&
    !rolesLoading &&
    !!normEmail(form.email) &&
    normEmail(form.email).includes("@") &&
    String(form.status || "").trim().length > 0;

  const roleSelectOptions = useMemo(
    () =>
      (roleOptions || []).map((r) => ({
        label: r.role_name,
        value: r.role_uuid,
      })),
    [roleOptions]
  );

  const fields: DynamicField[] = useMemo(
    () => [
      { type: "header", name: "h1", label: action === "edit" ? "Update User" : "Create User", col: 12 },

      // ✅ grid 4 for all (3 per row)
      { name: "email", label: "Email (unique)", type: "text", col: 4, value: form.email || "", required: true },

      { name: "display_name", label: "Display Name", type: "text", col: 4, value: (form.display_name ?? "") as any },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 4,
        value: (form.status || "active") as any,
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
        required: true,
      },

      {
        name: "bu_uuids",
        label: "Business Units",
        type: "multiselect",
        col: 4,
        value: (form.bu_uuids ?? []) as any,
        dropdownKey: "business_units",
        dropdownStatus: "active",
        fieldOverrides: { placeholder: "Select business units...", border: true } as any,
      },

      {
        name: "role_uuids",
        label: "Roles",
        type: "multiselect",
        col: 4,
        value: (form.role_uuids ?? []) as any,
        options: roleSelectOptions as any,
        fieldOverrides: { placeholder: "Select roles...", border: true } as any,
      },

      {
        name: "__email_verified",
        label: "Email Verified",
        type: "text",
        col: 4,
        value: form.email_verified ? "YES" : "NO",
        readonly: true as any,
      },

      ...(action === "edit"
        ? ([
            {
              name: "__updated_at",
              label: "Updated",
              type: "text",
              col: 4,
              value: fmtDDMMMYYYYHHmm((form as any).updated_at),
              readonly: true as any,
            },
          ] as DynamicField[])
        : []),
    ],
    [form, action, roleSelectOptions]
  );

  const onChange = (name: string, value: FieldValue) => {
    if (name === "email") {
      setForm((p) => ({ ...p, email: String(value ?? "") }));
      return;
    }
    if (name === "role_uuids") {
      rolesTouched.current = true;
      setForm((p) => ({ ...p, role_uuids: toStrArr(value) }));
      return;
    }
    if (name === "bu_uuids") {
      busTouched.current = true;
      setForm((p) => ({ ...p, bu_uuids: toStrArr(value) }));
      return;
    }
    setForm((p) => ({ ...p, [name]: value as any }));
  };

  const save = async () => {
    const email = normEmail(form.email);
    if (!email) return toastOnce("email_req", "Email required.");
    if (!email.includes("@")) return toastOnce("email_bad", "Enter a valid email.");

    const role_uuids = Array.isArray(form.role_uuids) ? form.role_uuids : [];
    const bu_uuids = Array.isArray(form.bu_uuids) ? form.bu_uuids : [];

    try {
      setLoading(true);

      if (action === "new") {
        const payload: UserCreateRequest = {
          email,
          display_name: String(form.display_name ?? "").trim() || null,
          avatar_file_id: String(form.avatar_file_id ?? "").trim() || null, // kept (hidden)
          status: (form.status || "active") as any,
          role_uuids,
          bu_uuids,
        } as any;

        await createUser(payload);
        toast.success("User created. Joining email will be sent by backend.");
        onClose?.();
        return;
      }

      const uid = String(form.uid || "").trim();
      if (!uid) return toast.error("Missing uid.");

      const payload: UserUpdateRequest = {
        email,
        display_name: String(form.display_name ?? "").trim() || null,
        avatar_file_id: String(form.avatar_file_id ?? "").trim() || null, // kept (hidden)
        status: (form.status || "active") as any,
        role_uuids,
        bu_uuids,
      } as any;

      await updateUser(uid, payload);
      toast.success("User updated.");
      onClose?.();
    } catch (e: any) {
      const msg = String(e?.message || "Save failed.");
      toast.error(looksLikeDupEmail(msg) ? "Email already exists. Use a different email." : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <Card className="p-4 md:p-6 rounded-none border bg-[hsl(var(--card))]">
        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-6 gap-3">
          <Button variant="outline" className="rounded-none btn-pressable" onClick={onClose} disabled={loading || rolesLoading}>
            Cancel
          </Button>

          <Button className="rounded-none btn-pressable" onClick={save} disabled={!canSave}>
            {loading ? "Saving…" : rolesLoading ? "Loading roles…" : "Save"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

(UserForm as any).formMeta = formMeta;
