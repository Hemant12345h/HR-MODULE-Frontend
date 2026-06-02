// src/views/org/audit/loginlogs/loginlogs.api.ts

import { http, unwrap, apiErrMsg } from "@/api/http";

import type { LoginLogsResponse } from "./loginlogs.types";

const API_PREFIX = "/org/audit/loginlogs";

export async function fetchLoginLogs(args: {
  page?: number;
  limit?: number;

  from_date?: string;
  to_date?: string;

  status?: string;
  login_type?: string;
  search?: string;
}) {
  try {
    const qs = new URLSearchParams();

    qs.set("page", String(args.page || 1));
    qs.set("limit", String(args.limit || 50));

    if (args.from_date) qs.set("from_date", args.from_date);
    if (args.to_date) qs.set("to_date", args.to_date);

    if (args.status) qs.set("status", args.status);
    if (args.login_type) qs.set("login_type", args.login_type);

    if (args.search?.trim()) {
      qs.set("search", args.search.trim());
    }

    const res = await http.get(`${API_PREFIX}?${qs.toString()}`);

    return unwrap<LoginLogsResponse>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}