// src\compos\DynamicForms\dropdowns\useDropdowns.ts

"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchDropdowns, type DropdownOptionUI } from "./dropdowns.client";

type DDStatus = "active" | "inactive" | "all";
type DDMode = "label" | "codeLabel";

export function useDropdowns(
  reqs: Array<{ key: string; status?: DDStatus; mode?: DDMode }>,
) {
  const [loading, setLoading] = useState(false);
  const [byKey, setByKey] = useState<Record<string, DropdownOptionUI[]>>({});
  const [emptyKeys, setEmptyKeys] = useState<string[]>([]);
  const [missingKeys, setMissingKeys] = useState<string[]>([]);
  const [error, setError] = useState<string>("");

  const normalized = useMemo(() => {
    const m = new Map<string, { key: string; status: DDStatus; mode: DDMode }>();

    for (const r of reqs) {
      const key = (r.key || "").trim();
      if (!key) continue;
      const status = r.status || "active";
      const mode = r.mode || "label";
      m.set(`${status}:${mode}:${key}`, { key, status, mode });
    }
    return Array.from(m.values());
  }, [reqs]);

  useEffect(() => {
    let alive = true;

    (async () => {
      if (!normalized.length) {
        setByKey({});
        setEmptyKeys([]);
        setMissingKeys([]);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const out: Record<string, DropdownOptionUI[]> = {};
        const empties: string[] = [];
        const miss: string[] = [];

        // group by status+mode
        const byGroup = new Map<string, typeof normalized>();
        for (const r of normalized) {
          const gk = `${r.status}:${r.mode}`;
          const arr = byGroup.get(gk) || [];
          arr.push(r);
          byGroup.set(gk, arr);
        }

        for (const [gk, arr] of byGroup.entries()) {
          const [status, mode] = gk.split(":") as [DDStatus, DDMode];
          const keys = arr.map((x) => x.key);
          const res = await fetchDropdowns(keys, status, mode);
          Object.assign(out, res.byKey);
          miss.push(...(res.missing || []));
          empties.push(...(res.empty || []));
        }

        // ensure emptyKeys also includes any empty arrays in out
        for (const k of Object.keys(out)) if ((out[k] || []).length === 0) empties.push(k);

        const uniq = (a: string[]) =>
          Array.from(new Set(a.map((x) => String(x || "").trim()).filter(Boolean)));

        if (!alive) return;
        setByKey(out);
        setEmptyKeys(uniq(empties));
        setMissingKeys(uniq(miss));
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message || "Dropdown load failed");
        setByKey({});
        setEmptyKeys([]);
        setMissingKeys([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [normalized]);

  return { byKey, emptyKeys, missingKeys, loading, error };
}
