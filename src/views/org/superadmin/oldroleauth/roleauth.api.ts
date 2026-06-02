// src/views/org/superadmin/roleauth/roleauth.api.ts
import { http, unwrap } from "@/api/http";
import type {
  RoleOptionsResponse,
  SaveResult,
  SaveSuperAdminPermissionsRequest,
  TenantsListResponse,
} from "./roleauth.types";

const base = "/org/superadmin/roleauth";

export async function listTenants(p: {
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<TenantsListResponse> {
  const res = await http.get(`${base}/tenants`, {
    params: {
      q: p.q || "",
      limit: p.limit ?? 20,
      offset: p.offset ?? 0,
    },
  });
  return unwrap<TenantsListResponse>(res as any);
}

export async function getRoleOptions(p: {
  tenant_id: string;
  user_id: number;
}): Promise<RoleOptionsResponse> {
  const res = await http.get(`${base}/role-options`, {
    params: { tenant_id: p.tenant_id, user_id: p.user_id },
  });
  return unwrap<RoleOptionsResponse>(res as any);
}

export async function savePermissions(p: {
  tenant_id: string;
  user_id: number;
  body: SaveSuperAdminPermissionsRequest;
}): Promise<SaveResult> {
  const res = await http.put(`${base}/tenants/${p.tenant_id}/permissions`, p.body, {
    params: { user_id: p.user_id },
  });
  return unwrap<SaveResult>(res as any);
}