// src/views/org/superadmin/vms/tabs/synclogs/synclogs.api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  DeleteSyncLogsResponse,
  SyncLogsListResponse,
} from "./synclogs.types";

const API_PREFIX = "/offline_sync/sync";

async function getRaw<T>(url: string, config?: any) {
  try {
    const res = await reactHttp.get(url, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

async function deleteRaw<T>(url: string, config?: any) {
  try {
    const res = await reactHttp.delete(url, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listSyncLogs(params: {
  page: number;
  limit: number;
  status?: string;
  table_name?: string;
  action?: string;
  search?: string;
}): Promise<SyncLogsListResponse> {
  const qs = new URLSearchParams();

  qs.set("page", String(params.page || 1));
  qs.set("limit", String(Math.min(Number(params.limit || 100), 500)));

  if (params.status && params.status !== "ALL") {
    qs.set("status", params.status);
  }

  if (params.table_name?.trim()) {
    qs.set("table_name", params.table_name.trim());
  }

  if (params.action?.trim()) {
    qs.set("action", params.action.trim());
  }

  if (params.search?.trim()) {
    qs.set("search", params.search.trim());
  }

  const r = await getRaw<SyncLogsListResponse>(
    `${API_PREFIX}/logs?${qs.toString()}`,
  );

  return {
    page: r?.page || params.page || 1,
    limit: r?.limit || params.limit || 100,
    total: r?.total || 0,
    timezone: r?.timezone || null,
    rows: r?.rows || [],
  };
}

export async function deleteSyncLog(
  log_id: string,
): Promise<DeleteSyncLogsResponse> {
  return deleteRaw<DeleteSyncLogsResponse>(
    `${API_PREFIX}/logs/${encodeURIComponent(log_id)}`,
  );
}

export async function deleteSyncLogs(params: {
  log_ids?: string[];
  delete_all?: boolean;
  status?: string;
  table_name?: string;
  action?: string;
}): Promise<DeleteSyncLogsResponse> {
  return deleteRaw<DeleteSyncLogsResponse>(`${API_PREFIX}/logs`, {
    data: params,
  });
}