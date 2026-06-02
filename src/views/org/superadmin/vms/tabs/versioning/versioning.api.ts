// src/views/org/superadmin/vms/tabs/versioning/versioning.api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  VmsVersionCheckResponse,
  VmsVersionCreateRequest,
  VmsVersionDetail,
  VmsVersionGridRow,
  VmsVersionUploadAssetRequest,
} from "./versioning.types";

const API_PREFIX = "/vrsn";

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

export async function listReleases(params?: {
  module_code?: string;
  platform_code?: string;
  search?: string;
  is_active?: boolean;
}): Promise<VmsVersionGridRow[]> {
  const qs = new URLSearchParams();
  if (params?.module_code?.trim()) qs.set("module_code", params.module_code.trim());
  if (params?.platform_code?.trim()) qs.set("platform_code", params.platform_code.trim());
  if (params?.search?.trim()) qs.set("search", params.search.trim());
  if (typeof params?.is_active === "boolean") qs.set("is_active", String(params.is_active));

  const r = await getRaw<{ items: VmsVersionGridRow[] }>(
    `${API_PREFIX}/releases/grid${qs.toString() ? `?${qs.toString()}` : ""}`,
  );
  return r?.items || [];
}

export async function getReleaseDetail(releaseUuid: string): Promise<VmsVersionDetail> {
  const r = await getRaw<{ data: VmsVersionDetail }>(
    `${API_PREFIX}/releases/${encodeURIComponent(releaseUuid)}`,
  );
  return r?.data as VmsVersionDetail;
}

export async function createRelease(
  payload: VmsVersionCreateRequest,
): Promise<VmsVersionDetail> {
  const r = await postRaw<{ data: VmsVersionDetail }>(
    `${API_PREFIX}/releases/create`,
    payload,
  );
  return r?.data as VmsVersionDetail;
}

export async function setLatestRelease(releaseUuid: string): Promise<VmsVersionDetail> {
  const r = await putRaw<{ data: VmsVersionDetail }>(
    `${API_PREFIX}/releases/${encodeURIComponent(releaseUuid)}/set-latest`,
    {},
  );
  return r?.data as VmsVersionDetail;
}

export async function uploadReleaseAsset(
  releaseUuid: string,
  file: File,
  payload: VmsVersionUploadAssetRequest,
): Promise<any> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("asset_role", payload.asset_role);
  if (payload.from_version_code) fd.append("from_version_code", payload.from_version_code);
  if (payload.to_version_code) fd.append("to_version_code", payload.to_version_code);
  fd.append("is_primary", String(!!payload.is_primary));
  fd.append("is_active", String(payload.is_active ?? true));
  if (payload.mime_type) fd.append("mime_type", payload.mime_type);

  const r = await postRaw<{ data: any }>(
    `${API_PREFIX}/releases/${encodeURIComponent(releaseUuid)}/assets/upload`,
    fd,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return r?.data;
}

export async function checkVersion(params: {
  module_code: string;
  platform_code: string;
  current_version: string;
}): Promise<VmsVersionCheckResponse> {
  const qs = new URLSearchParams();
  qs.set("module_code", params.module_code);
  qs.set("platform_code", params.platform_code);
  qs.set("current_version", params.current_version);

  const r = await getRaw<{ data: VmsVersionCheckResponse }>(
    `${API_PREFIX}/online-check?${qs.toString()}`
  );
  return r?.data as VmsVersionCheckResponse;
}

export async function downloadAsset(assetUuid: string, fileName?: string | null) {
  try {
    const res = await reactHttp.get(
      `${API_PREFIX}/releases/download/${encodeURIComponent(assetUuid)}`,
      {
        responseType: "blob",
      },
    );

    const blob = res.data as Blob;
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = String(fileName || "download.bin");
    document.body.appendChild(a);
    a.click();
    a.remove();

    window.URL.revokeObjectURL(url);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}