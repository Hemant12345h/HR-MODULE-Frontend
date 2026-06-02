// src/views/org/superadmin/roleauth/roleauth.api.ts
import { http, unwrap, apiErrMsg } from "@/api/http";

const API_PREFIX = "/org/superadmin/roleauth";

/* ================= TYPES ================= */

export type TenantRow = {
  tenant_id: string;
  user_id: number;
  display_name: string;
  email: string;
  org_name?: string | null;
  modules_count: number;
  superadmin_exists: boolean;
  superadmin_role_uuid?: string | null;
  superadmin_status?: string | null;
};

export type TenantsListResponse = {
  meta: { limit: number; offset: number; count: number };
  items: TenantRow[];
};

export type RoleOption = {
  uuid: string;
  module_name: string;
  mainmenu: string;
  menu_group: string;
  submenulabel: string;
  actions: string;
  selected_actions?: string[];
};

export type RoleOptionsResponse = {
  tenant_id: string;
  user_id: number;
  superadmin_exists: boolean;
  superadmin_role_uuid?: string | null;
  allowed_modules: string[];
  options: RoleOption[];
  server_time?: string;
};

export type SavePayload = {
  permissions: Array<{ option_uuid: string; actions: string[] }>;
};

export type SaveResult = {
  ok: boolean;
  tenant_id: string;
  superadmin_role_uuid: string;
  created: boolean;
  message?: string | null;
  time?: string;
};

/* ================= API ================= */

export async function listTenants(args: { q?: string; limit?: number; offset?: number }) {
  try {
    const q = (args.q || "").trim();
    const limit = Math.min(200, Math.max(1, Number(args.limit ?? 20)));
    const offset = Math.max(0, Number(args.offset ?? 0));

    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    qs.set("limit", String(limit));
    qs.set("offset", String(offset));

    const res = await http.get(`${API_PREFIX}/tenants?${qs.toString()}`);
    const data = unwrap<TenantsListResponse>(res as any);
    const items = (Array.isArray(data?.items) ? data.items : []).map((r: any) => {
      const v = r?.superadmin_exists;
      const b =
        v === true ||
        v === 1 ||
        v === "1" ||
        v === "t" ||
        v === "true" ||
        v === "TRUE" ||
        v === "yes";
      return { ...r, superadmin_exists: b } as TenantRow;
    });

    return { ...data, items };
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function fetchRoleOptions(tenantID: string, userID: number) {
  try {
    const qs = new URLSearchParams();
    qs.set("tenant_id", tenantID);
    qs.set("user_id", String(userID));

    const res = await http.get(`${API_PREFIX}/role-options?${qs.toString()}`);
    return unwrap<RoleOptionsResponse>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function saveSuperAdminPermissions(tenantID: string, userID: number, payload: SavePayload) {
  try {
    const qs = new URLSearchParams();
    qs.set("user_id", String(userID));

    const res = await http.put(
      `${API_PREFIX}/tenants/${encodeURIComponent(tenantID)}/permissions?${qs.toString()}`,
      payload
    );
    return unwrap<SaveResult>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}