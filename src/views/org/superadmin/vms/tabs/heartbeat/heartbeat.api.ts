// src/views/org/superadmin/vms/tabs/heartbeat/heartbeat.api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  HeartbeatDetailResponse,
  HeartbeatGroupedResponse,
} from "./heartbeat.types";

const API_PREFIX = "/offline_sync/heartbeatcheck";

async function getRaw<T>(url: string, config?: any) {
  try {
    const res = await reactHttp.get(url, config);
    return unwrapNode<T>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

function buildDateQs(params: { from_date?: string; to_date?: string }) {
  const qs = new URLSearchParams();

  if (params.from_date) qs.set("from_date", params.from_date);
  if (params.to_date) qs.set("to_date", params.to_date);

  return qs.toString();
}

function normalizeNodeResponse<T>(raw: any): { data: T[]; meta: any } {
  if (Array.isArray(raw)) {
    return {
      data: raw,
      meta: { count: raw.length },
    };
  }

  if (raw && Array.isArray(raw.data)) {
    return {
      data: raw.data,
      meta: raw.meta || { count: raw.data.length },
    };
  }

  return {
    data: [],
    meta: { count: 0 },
  };
}

export async function listHeartbeatDetails(params: {
  from_date?: string;
  to_date?: string;
}): Promise<HeartbeatDetailResponse> {
  const qs = buildDateQs(params);
  const raw = await getRaw<any>(`${API_PREFIX}/list${qs ? `?${qs}` : ""}`);
  const normalized = normalizeNodeResponse<any>(raw);

  return {
    data: normalized.data,
    meta: normalized.meta,
  };
}

export async function listHeartbeatGrouped(params: {
  from_date?: string;
  to_date?: string;
}): Promise<HeartbeatGroupedResponse> {
  const qs = buildDateQs(params);
  const raw = await getRaw<any>(`${API_PREFIX}/grouped${qs ? `?${qs}` : ""}`);
  const normalized = normalizeNodeResponse<any>(raw);

  return {
    data: normalized.data,
    meta: normalized.meta,
  };
}