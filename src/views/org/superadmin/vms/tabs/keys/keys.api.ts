import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  VmsKeyCreateRequest,
  VmsKeyDetail,
  VmsKeyGridRow,
  VmsKeyLogRow,
  VmsKeyRenewRequest,
  VmsKeyTerminateRequest,
  VmsKeyStatusFilter,
  VmsTenantOption,
} from "./keys.types";

const API_PREFIX = "/org/superadmin/vms/keys";

async function getRaw<T>(url: string, config?: any) {
  try {
    const res = await reactHttp.get(url, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

async function postRaw<T>(url: string, data?: any, config?: any) {
  try {
    const res = await reactHttp.post(url, data, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

async function putRaw<T>(url: string, data?: any, config?: any) {
  try {
    const res = await reactHttp.put(url, data, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listTenants(): Promise<VmsTenantOption[]> {
  const r = await getRaw<{ items: VmsTenantOption[] }>(`${API_PREFIX}/tenants`);
  return r?.items || [];
}

export async function listGrid(params: {
  tenant_id: string;
  status?: VmsKeyStatusFilter;
  search?: string;
}): Promise<VmsKeyGridRow[]> {
  const qs = new URLSearchParams();
  qs.set("tenant_id", params.tenant_id);
  if (params.status) qs.set("status", params.status);
  if (params.search?.trim()) qs.set("search", params.search.trim());

  const r = await getRaw<{ items: VmsKeyGridRow[] }>(
    `${API_PREFIX}/grid?${qs.toString()}`,
  );
  return r?.items || [];
}

export async function getKeyDetail(
  tenantId: string,
  offlineKeyUuid: string,
): Promise<VmsKeyDetail> {
  const r = await getRaw<{ data: VmsKeyDetail }>(
    `${API_PREFIX}/${encodeURIComponent(
      offlineKeyUuid,
    )}?tenant_id=${encodeURIComponent(tenantId)}`,
  );
  return r?.data as VmsKeyDetail;
}

export async function createKey(
  payload: VmsKeyCreateRequest,
): Promise<VmsKeyDetail> {
  const r = await postRaw<{ data: VmsKeyDetail }>(`${API_PREFIX}/create`, payload);
  return r?.data as VmsKeyDetail;
}

export async function renewKey(
  offlineKeyUuid: string,
  payload: VmsKeyRenewRequest,
): Promise<VmsKeyDetail> {
  const r = await putRaw<{ data: VmsKeyDetail }>(
    `${API_PREFIX}/${encodeURIComponent(offlineKeyUuid)}/renew`,
    payload,
  );
  return r?.data as VmsKeyDetail;
}

export async function terminateKey(
  offlineKeyUuid: string,
  payload: VmsKeyTerminateRequest,
): Promise<VmsKeyDetail> {
  const r = await putRaw<{ data: VmsKeyDetail }>(
    `${API_PREFIX}/${encodeURIComponent(offlineKeyUuid)}/terminate`,
    payload,
  );
  return r?.data as VmsKeyDetail;
}

export async function listLogs(params: {
  tenant_id: string;
  vessel_uuid?: string;
  offline_key_uuid?: string;
  from?: string;
  to?: string;
}): Promise<VmsKeyLogRow[]> {
  const qs = new URLSearchParams();
  qs.set("tenant_id", params.tenant_id);
  if (params.vessel_uuid) qs.set("vessel_uuid", params.vessel_uuid);
  if (params.offline_key_uuid) qs.set("offline_key_uuid", params.offline_key_uuid);
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);

  const r = await getRaw<{ items: VmsKeyLogRow[] }>(
    `${API_PREFIX}/logs/list?${qs.toString()}`,
  );
  return r?.items || [];
}