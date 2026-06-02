// src/api/reactAPI.ts

import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import type { ApiResp } from "./http";

const baseURL =
  import.meta.env.VITE_NODE_API_BASE_URL?.toString().trim() ||
  "http://localhost:4000/api";

export const reactHttp = axios.create({
  baseURL,
  withCredentials: true,
});

reactHttp.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const screenRoute =
    window.location.pathname + window.location.search + (window.location.hash || "");
  const fullUrl = window.location.href;

  config.headers = config.headers || {};
  // ✅ route/screen (what you want for notifications/audit)
  config.headers["X-Screen-Route"] = screenRoute;
  // ✅ optional: full URL (useful for debugging)
  config.headers["X-Frontend-URL"] = fullUrl;
  config.headers["X-Timezone"] =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "";

  return config;
});

// works with BOTH: {ok:true,data:...} OR raw json
export function unwrapNode<T>(res: AxiosResponse<ApiResp<T> | T>): T {
  const d: any = res.data;

  if (d && d.ok === true && "data" in d) return d.data as T;
  if (d && d.ok === false) {
    const msg = d?.error?.message || "Request failed";
    const code = d?.error?.code || "unknown";
    const err = new Error(msg);
    (err as any).code = code;
    throw err;
  }

  return d as T;
}

export function nodeApiErrMsg(e: unknown): string {
  const err = e as AxiosError<any>;
  return String(
    err?.response?.data?.error?.message ||
      err?.response?.data?.message ||
      err?.message ||
      "Request failed"
  );
}
