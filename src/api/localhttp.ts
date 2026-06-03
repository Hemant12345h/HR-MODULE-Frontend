// src/api/http.ts

import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

export type ApiOK<T> = { ok: true; data: T };
export type ApiErr = { ok: false; error: { code: string; message: string } };
export type ApiResp<T> = ApiOK<T> | ApiErr;

const baseURL =
  import.meta.env.VITE_LOCALAPI_BASE_URL?.toString().trim() ||
  "http://localhost:8080/api";

export const http = axios.create({
  baseURL,
  withCredentials: true,
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const url = window.location.pathname + window.location.search;

  config.headers = config.headers || {};
  config.headers["X-Frontend-URL"] = url;
  config.headers["X-Timezone"] =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "";

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    const status = error?.response?.status;

    if (status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("user");
      sessionStorage.clear();

      if (window.location.pathname !== "/") {
        window.location.replace("/");
      }
    }

    return Promise.reject(error);
  },
);

export function unwrap<T>(res: AxiosResponse<ApiResp<T>>): T {
  if (res.data && (res.data as any).ok === true) {
    return (res.data as any).data as T;
  }

  const msg = (res.data as any)?.error?.message || "Request failed";
  const code = (res.data as any)?.error?.code || "unknown";
  const err = new Error(msg);
  (err as any).code = code;
  throw err;
}

export function apiErrMsg(e: unknown): string {
  const err = e as AxiosError<any>;

  const msg =
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    err?.message ||
    "Request failed";

  return String(msg);
}