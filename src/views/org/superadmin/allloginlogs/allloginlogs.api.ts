// src/views/org/superadmin/allloginlogs/allloginlogs.api.ts

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { AllLoginLogsResponse } from "./allloginlogs.types";

const API_PREFIX = "/org/superadmin/allloginlogs";

export async function fetchAllLoginLogs(args: {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  status?: string;
  login_type?: string;
  search?: string;
  org_name?: string;
}) {
  try {
    const qs = new URLSearchParams();

    qs.set("page", String(args.page || 1));
    qs.set("limit", String(args.limit || 50));

    if (args.from_date) qs.set("from_date", args.from_date);
    if (args.to_date) qs.set("to_date", args.to_date);
    if (args.status) qs.set("status", args.status);
    if (args.login_type) qs.set("login_type", args.login_type);
    if (args.search?.trim()) qs.set("search", args.search.trim());
    if (args.org_name?.trim()) qs.set("org_name", args.org_name.trim());

    const res = await http.get(`${API_PREFIX}?${qs.toString()}`);
    return unwrap<AllLoginLogsResponse>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}