// src/compos/DynamicForms/DynamicForm.tsx

"use client";

import React, { useEffect, useMemo } from "react";
import { toast } from "react-toastify";

import FieldShell from "./FieldShell";
import FieldRenderer from "./FieldRenderer";
import type { DynamicField, FieldValue } from "./inputs/types";

import { useDropdowns } from "@/compos/DynamicForms/dropdowns/useDropdowns";

/* ---------------- GRID ---------------- */

const GRID_MAP: Record<number, string> = {
  12: "grid grid-cols-12 gap-4",
  8: "grid grid-cols-8 gap-4",
  6: "grid grid-cols-6 gap-4",
};

const COL_MAP_MD: Record<number, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
  7: "md:col-span-7",
  8: "md:col-span-8",
  9: "md:col-span-9",
  10: "md:col-span-10",
  11: "md:col-span-11",
  12: "md:col-span-12",
};

const HEADER_CLASS: Record<"h1" | "h2" | "h3" | "h4" | "h5" | "h6", string> = {
  h1: "text-2xl font-semibold",
  h2: "text-xl font-semibold",
  h3: "text-lg font-semibold",
  h4: "text-base font-semibold",
  h5: "text-sm font-semibold",
  h6: "text-xs font-semibold text-muted-foreground",
};

type DropdownStatus = "active" | "inactive" | "all";
type DropdownMode = "label" | "codeLabel";

/* ---------------- COMPONENT ---------------- */

export default function DynamicForm({
  fields,
  onChange,
  layout = 12,
  onDropdownStateChange,
}: {
  fields: DynamicField[];
  onChange?: (name: string, value: FieldValue) => void;
  layout?: 12 | 8 | 6;
  onDropdownStateChange?: (s: {
    emptyKeys: string[];
    missingKeys: string[];
    loading: boolean;
    error?: string;
  }) => void;
}) {
  const dropdownReqs = useMemo(() => {
    const reqs: Array<{
      key: string;
      status: DropdownStatus;
      mode?: DropdownMode;
    }> = [];

    for (const f of fields as any[]) {
      const t = f?.type;
      const isSelect = t === "select" || t === "multiselect" || t === "combo";
      if (!isSelect) continue;

      const hasOptions = Array.isArray(f?.options) && f.options.length > 0;
      if (hasOptions) continue;

      const key = String(f?.dropdownKey || "").trim();
      if (!key) continue;

      const status =
        (String(f?.dropdownStatus || "active").trim() as DropdownStatus) ||
        "active";

      const mode = (f?.dropdownMode as DropdownMode) || "label";

      reqs.push({ key, status, mode });
    }

    const seen = new Set<string>();
    return reqs.filter((r) => {
      const k = `${r.status}:${r.mode ?? "label"}:${r.key}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [fields]);

  const { byKey, emptyKeys, missingKeys, loading, error } =
    useDropdowns(dropdownReqs);

  useEffect(() => {
    onDropdownStateChange?.({
      emptyKeys,
      missingKeys,
      loading,
      error: error || undefined,
    });
  }, [emptyKeys, missingKeys, loading, error, onDropdownStateChange]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  useEffect(() => {
    if (missingKeys?.length)
      toast.error(`Dropdown missing: ${missingKeys.join(", ")}`);
  }, [missingKeys]);

  useEffect(() => {
    if (emptyKeys?.length)
      toast.error(`Dropdown empty: ${emptyKeys.join(", ")}`);
  }, [emptyKeys]);

  const hydratedFields = useMemo(() => {
    return (fields as any[]).map((f) => {
      const t = f?.type;
      const isSelect = t === "select" || t === "multiselect" || t === "combo";
      if (!isSelect) return f;

      if (Array.isArray(f?.options) && f.options.length) return f;

      const key = String(f?.dropdownKey || "").trim();
      if (!key) return f;

      const opts = byKey[key] || [];

      return {
        ...f,
        options: opts,
        _dropdownLoading: loading && opts.length === 0,
      };
    }) as DynamicField[];
  }, [fields, byKey, loading]);

  useEffect(() => {
    if (!onChange) return;

    for (const f of hydratedFields as any[]) {
      const t = f?.type;
      const isSingleSelect = t === "select" || t === "combo";
      if (!isSingleSelect) continue;

      if (!f?.setFirstValue) continue;
      if (f?.readonly || f?.disabled) continue;

      const current = String(f?.value || "").trim();
      if (current) continue;

      const first = Array.isArray(f?.options) ? f.options[0] : null;
      const firstValue = String(first?.value || "").trim();

      if (firstValue) {
        onChange(String(f.name), firstValue as FieldValue);
      }
    }
  }, [hydratedFields, onChange]);

  return (
    <div className={GRID_MAP[layout]}>
      {hydratedFields.map((field) => {
        const colClass = `col-span-12 ${
          COL_MAP_MD[(field as any).col ?? layout]
        }`;

        if ((field as any).type === "header") {
          const raw = (field as any).headerLevel;
          const lvl: keyof typeof HEADER_CLASS =
            raw === "h1" ||
            raw === "h2" ||
            raw === "h3" ||
            raw === "h4" ||
            raw === "h5" ||
            raw === "h6"
              ? raw
              : "h3";

          const cls = `col-span-12 pb-1 -mt-2 ${HEADER_CLASS[lvl]}`;

          if (lvl === "h1")
            return (
              <h1 key={(field as any).name} className={cls}>
                {(field as any).label}
              </h1>
            );

          if (lvl === "h2")
            return (
              <h2 key={(field as any).name} className={cls}>
                {(field as any).label}
              </h2>
            );

          return (
            <h3 key={(field as any).name} className={cls}>
              {(field as any).label}
            </h3>
          );
        }

        if ((field as any).type === "paragraph")
          return (
            <div
              key={(field as any).name}
              className="col-span-12 text-sm text-muted-foreground py-1"
            >
              {(field as any).label}
            </div>
          );

        if ((field as any).type === "divider")
          return (
            <hr
              key={(field as any).name}
              className="col-span-12 border-muted"
            />
          );

        if ((field as any).type === "spacer")
          return (
            <div
              key={(field as any).name}
              className="col-span-12"
              style={{ height: (field as any).height ?? 16 }}
            />
          );

        if ((field as any).type === "note") {
          const v = String((field as any).noteVariant || "info").toLowerCase();

          const cls =
            v === "warning"
              ? "bg-yellow-50 border-yellow-200 text-yellow-900"
              : v === "error"
                ? "bg-red-50 border-red-200 text-red-900"
                : v === "success"
                  ? "bg-green-50 border-green-200 text-green-900"
                  : "bg-blue-50 border-blue-200 text-blue-900";

          return (
            <div
              key={(field as any).name}
              className={`col-span-12 text-sm p-3 border ${cls}`}
            >
              {(field as any).label}
            </div>
          );
        }

        if ((field as any).type === "checklist") {
          return (
            <div key={(field as any).name} className="col-span-12">
              <FieldRenderer field={field as any} onChange={onChange} />
            </div>
          );
        }

        return (
          <div key={(field as any).name} className={colClass}>
            <FieldShell
              label={(field as any).label}
              required={(field as any).required}
              helperRight={(field as any).helperRight}
              help={(field as any).help}
              helpText={(field as any).helpText}
            >
              <FieldRenderer field={field as any} onChange={onChange} />
            </FieldShell>
          </div>
        );
      })}
    </div>
  );
}