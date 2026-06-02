"use client";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { ApprovedAdminRow, PendingRequestRow, UserModulesFormData } from "./moduleauth.types";

const API_PREFIX = "/org/superadmin/auth";

// backend gives: { ok:true, data:{ data:{ rows: [...] } } }
type WrappedRowsResp<T> = { data?: { rows?: T[] } };
type WrappedFormResp<T> = { data?: T };

type MsgResp = { data?: { message?: string } } | { message?: string };

function pickRows<T>(x: any): T[] {
  const rows =
    x?.rows ??
    x?.data?.rows ?? // ✅ after unwrap: { data: { rows } }
    x?.data?.data?.rows ?? // (extra safe)
    [];
  return Array.isArray(rows) ? rows : [];
}

function pickForm<T>(x: any): T {
  // after unwrap: { data: { user, modules } }
  const v = x?.data ?? x;
  return v as T;
}

function pickMessage(x: any): string {
  return String(x?.message ?? x?.data?.message ?? "OK");
}

export async function fetchPendingRequests(tenantId?: string | null): Promise<PendingRequestRow[]> {
  try {
    const qs = tenantId ? `?tenant_id=${encodeURIComponent(tenantId)}` : "";
    const res = await http.get(`${API_PREFIX}/module-requests${qs}`);

    // unwrap returns res.data.data (the inner "data" of ok wrapper)
    const data = unwrap<WrappedRowsResp<PendingRequestRow>>(res as any);
    return pickRows<PendingRequestRow>(data);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function fetchApprovedAdmins(tenantId?: string | null): Promise<ApprovedAdminRow[]> {
  try {
    const qs = tenantId ? `?tenant_id=${encodeURIComponent(tenantId)}` : "";
    const res = await http.get(`${API_PREFIX}/approved-admins${qs}`);

    const data = unwrap<WrappedRowsResp<ApprovedAdminRow>>(res as any);
    return pickRows<ApprovedAdminRow>(data);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function fetchUserModulesForm(uid: string): Promise<UserModulesFormData> {
  try {
    const res = await http.get(`${API_PREFIX}/users/${encodeURIComponent(uid)}/modules`);

    // unwrap returns: { data: { user, modules } }
    const data = unwrap<WrappedFormResp<UserModulesFormData>>(res as any);
    return pickForm<UserModulesFormData>(data);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export async function saveUserModules(uid: string, payload: { module_keys: string[]; remarks?: string }) {
  try {
    const res = await http.put(`${API_PREFIX}/users/${encodeURIComponent(uid)}/modules`, payload);

    // unwrap returns: { data: { message } } OR { message } depending on backend
    const data = unwrap<MsgResp>(res as any);
    return { message: pickMessage(data) };
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}