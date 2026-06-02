// src/views/org/superadmin/vms/tabs/tabledata/tabledata.api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  OfflineColumnRow,
  OfflineSchemaRow,
  OfflineTableRecordsResponse,
  OfflineTableRow,
} from "./tabledata.types";

const API_PREFIX = "/offline_sync/sync/tabledata";

async function getRaw<T>(url: string, config?: any) {
  try {
    const res = await reactHttp.get(url, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listOfflineSchemas(): Promise<OfflineSchemaRow[]> {
  return getRaw<OfflineSchemaRow[]>(`${API_PREFIX}/schemas`);
}

export async function listOfflineTables(
  schema = "public",
): Promise<OfflineTableRow[]> {
  const qs = new URLSearchParams();
  qs.set("schema", schema);

  return getRaw<OfflineTableRow[]>(`${API_PREFIX}/tables?${qs.toString()}`);
}

export async function listOfflineColumns(params: {
  schema: string;
  table: string;
}): Promise<{
  table: OfflineTableRow;
  columns: OfflineColumnRow[];
}> {
  const qs = new URLSearchParams();
  qs.set("schema", params.schema);
  qs.set("table", params.table);

  return getRaw(`${API_PREFIX}/columns?${qs.toString()}`);
}

export async function listOfflineTableRecords(params: {
  schema: string;
  table: string;
  page: number;
  limit: number;
  order_by?: string;
  order_dir?: "asc" | "desc";
}): Promise<OfflineTableRecordsResponse> {
  const qs = new URLSearchParams();

  qs.set("schema", params.schema);
  qs.set("table", params.table);
  qs.set("page", String(params.page || 1));
  qs.set("limit", String(params.limit || 20));

  if (params.order_by?.trim()) qs.set("order_by", params.order_by.trim());
  if (params.order_dir) qs.set("order_dir", params.order_dir);

  return getRaw<OfflineTableRecordsResponse>(
    `${API_PREFIX}/records?${qs.toString()}`,
  );
}