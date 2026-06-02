// src\compos\DynamicForms\dropdowns\dropdowns.client.ts

"use client";

import { http, unwrap, apiErrMsg } from "@/api/http";

export type DropdownOptionUI = { label: string; value: string; code?: string };
type DropdownOptionDTO = { label: string; value: string; code?: string };

type DropdownsDTO = {
  dropdowns: Record<string, DropdownOptionDTO[]>;
  missing_keys?: string[] | null;
  empty_keys?: string[] | null;
};

const API_PREFIX = "/org";

// cache key includes labelMode
const cache = new Map<string, DropdownOptionUI[]>();
const inflight = new Map<string, Promise<void>>();

function mapOpt(
  x: DropdownOptionDTO,
  mode?: "label" | "codeLabel",
): DropdownOptionUI {
  const label =
    mode === "codeLabel" && x.code ? `${x.code} - ${x.label}` : x.label;
  return { label, value: x.value, code: x.code };
}

function ck(
  status: "active" | "inactive" | "all",
  key: string,
  mode?: "label" | "codeLabel",
) {
  return `${status}:${mode ?? "label"}:${key}`;
}

function byKeyEmptyKeys(byKey: Record<string, DropdownOptionUI[]>) {
  return Object.keys(byKey).filter((k) => (byKey[k] || []).length === 0);
}

export async function fetchDropdowns(
  keys: string[],
  status: "active" | "inactive" | "all" = "active",
  labelMode?: "label" | "codeLabel",
): Promise<{
  byKey: Record<string, DropdownOptionUI[]>;
  missing: string[];
  empty: string[];
}> {
  const clean = Array.from(new Set(keys.map((k) => k.trim()).filter(Boolean)));
  if (!clean.length) return { byKey: {}, missing: [], empty: [] };

  const need = clean.filter((k) => !cache.has(ck(status, k, labelMode)));

  // nothing to fetch
  if (!need.length) {
    const byKey: Record<string, DropdownOptionUI[]> = {};
    for (const k of clean) byKey[k] = cache.get(ck(status, k, labelMode)) || [];
    return { byKey, missing: [], empty: byKeyEmptyKeys(byKey) };
  }

  const batchKey = `${status}:${labelMode ?? "label"}:${need.join(",")}`;

  if (!inflight.has(batchKey)) {
    inflight.set(
      batchKey,
      (async () => {
        const qs = new URLSearchParams();
        qs.set("keys", need.join(","));
        qs.set("status", status);

        // console.log("[Dropdown API Request]:", {
        //   url: `${API_PREFIX}/dropdowns`,
        //   keys: need,
        //   status,
        //   mode: labelMode ?? "label",
        //   fullUrl: `${API_PREFIX}/dropdowns?${qs.toString()}`,
        // });

        try {
          const res = await http.get(`${API_PREFIX}/dropdowns?${qs.toString()}`);
          const dto = unwrap<DropdownsDTO>(res as any);

          // console.log("[Dropdown API Response]:", dto);

          const dd = dto?.dropdowns || {};
          for (const k of need) {
            const list = Array.isArray(dd[k]) ? dd[k] : [];
            cache.set(
              ck(status, k, labelMode),
              list.map((x) => mapOpt(x, labelMode)),
            );
          }
        } catch (e) {
          for (const k of need) cache.set(ck(status, k, labelMode), []);
          throw new Error(apiErrMsg(e));
        } finally {
          inflight.delete(batchKey);
        }
      })(),
    );
  }

  await inflight.get(batchKey);

  const byKey: Record<string, DropdownOptionUI[]> = {};
  for (const k of clean) byKey[k] = cache.get(ck(status, k, labelMode)) || [];

  // NOTE: backend missing/empty is only known during fetch;
  // we return empty computed from final byKey (safe)
  return { byKey, missing: [], empty: byKeyEmptyKeys(byKey) };
}
