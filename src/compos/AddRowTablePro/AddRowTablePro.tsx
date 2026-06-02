// erp-frontend/src/compos/AddRowTablePro/AddRowTablePro.tsx
"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import FieldRenderer from "@/compos/DynamicForms/FieldRenderer";
import type { FieldValue } from "@/compos/DynamicForms/inputs/types";
import type { AddRowRecord, AddRowTableProProps } from "./types";
import { Plus, Trash2, Copy, AlertTriangle } from "lucide-react";
import IconButton from "@/compos/other/IconButton";

import { useDropdowns } from "@/compos/DynamicForms/dropdowns/useDropdowns";

function uid() {
  // @ts-ignore
  return (
    (globalThis.crypto?.randomUUID?.() as string) ||
    `row_${Date.now()}_${Math.random().toString(16).slice(2)}`
  );
}

// ✅ improved emptiness check (supports File, {url}, etc)
function isEmpty(v: any) {
  if (v === null || v === undefined) return true;

  // File
  if (typeof File !== "undefined" && v instanceof File) return false;

  // ViewFileValue { file?, url? }
  if (typeof v === "object") {
    const u = String(v?.url || "").trim();
    if (u) return false;
    if (typeof File !== "undefined" && v?.file instanceof File) return false;
  }

  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  return false;
}

/** ✅ supports both {key} and DynamicField {name} */
function colKey(c: any) {
  return String(c?.key || c?.name || "");
}
function colLabel(c: any) {
  const k = colKey(c);
  return String(c?.label || k || "");
}

/** ✅ stable row id even if caller didn't supply _id (won't mutate rows) */
function rowId(r: any, idx: number) {
  return String(r?._id || r?.id || r?.uuid || `row_${idx}`);
}

type DDStatus = "active" | "inactive" | "all";
type DDMode = "label" | "codeLabel";

export default function AddRowTablePro({
  title = "Rows",
  subtitle = "Add and manage row items.",
  columns,
  rows,
  onChange,
  createEmptyRow,

  showSno = true,
  readonly = false,

  allowDuplicate = true,
  allowDelete = true,

  maxRows,
  validateRow,

  gridTemplate,

  footerRight = null,
}: AddRowTableProProps) {
  const template = useMemo(() => {
    if (gridTemplate) return gridTemplate;

    const parts: string[] = [];
    if (showSno) parts.push("56px");
    for (const c of columns) parts.push((c as any).grid || "minmax(160px,1fr)");
    parts.push("96px"); // actions
    return parts.join(" ");
  }, [gridTemplate, showSno, columns]);

  /* =========================================================
     ✅ DROPDOWNS: hydrate options for table cells
  ========================================================= */

  const dropdownReqs = useMemo(() => {
    const reqs: Array<{ key: string; status?: DDStatus; mode?: DDMode }> = [];

    for (const c of (columns as any[]) || []) {
      const t = c?.type;
      const isSelect = t === "select" || t === "multiselect" || t === "combo";
      if (!isSelect) continue;

      // if options already provided, no need to fetch
      const hasOptions = Array.isArray(c?.options) && c.options.length > 0;
      if (hasOptions) continue;

      const key = String(c?.dropdownKey || "").trim();
      if (!key) continue;

      const status =
        (String(c?.dropdownStatus || "active").trim() as DDStatus) || "active";

      // ✅ support both names (your code uses dropdownLabelMode)
      const mode =
        (c?.dropdownMode as DDMode) ||
        (c?.dropdownLabelMode as DDMode) ||
        "label";

      reqs.push({ key, status, mode });
    }

    // unique by key+status+mode
    const seen = new Set<string>();
    return reqs.filter((r) => {
      const k = `${r.status || "active"}:${r.mode || "label"}:${r.key}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [columns]);

  const { byKey, emptyKeys, missingKeys, loading, error } =
    useDropdowns(dropdownReqs);

  useEffect(() => {
    if (error) console.error("[AddRowTablePro] dropdown error:", error);
  }, [error]);

  useEffect(() => {
    if (missingKeys?.length)
      console.warn("[AddRowTablePro] dropdown missing:", missingKeys);
  }, [missingKeys]);

  useEffect(() => {
    if (emptyKeys?.length)
      console.warn("[AddRowTablePro] dropdown empty:", emptyKeys);
  }, [emptyKeys]);

  function columnOptions(c: any): any[] {
    if (Array.isArray(c?.options) && c.options.length) return c.options;
    const key = String(c?.dropdownKey || "").trim();
    if (!key) return [];
    return byKey?.[key] || [];
  }

  function isDropdownLoadingFor(c: any) {
    const key = String(c?.dropdownKey || "").trim();
    if (!key) return false;
    const opts = byKey?.[key] || [];
    return loading && opts.length === 0;
  }

  /* ========================================================= */

  const addRow = () => {
    if (readonly) return;
    if (typeof maxRows === "number" && rows.length >= maxRows) return;

    const base = createEmptyRow();
    const next: AddRowRecord = { _id: uid(), ...base };
    onChange([...(rows || []), next]);
  };

  const deleteRow = (idx: number) => {
    if (readonly) return;
    const next = rows.filter((_, i) => i !== idx);
    onChange(next);
  };

  const duplicateRow = (idx: number) => {
    if (readonly) return;
    if (!allowDuplicate) return;
    if (typeof maxRows === "number" && rows.length >= maxRows) return;

    const r = rows[idx];
    const copy: AddRowRecord = { ...r, _id: uid() };
    const next = [...rows.slice(0, idx + 1), copy, ...rows.slice(idx + 1)];
    onChange(next);
  };

  // ✅ IMPORTANT: patch multiple keys in ONE update (fixes file lost bug)
  const patchRow = (idx: number, patch: Record<string, any>) => {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  };

  // ✅ moved OUT of render loops (fixes hook-order crash)
  const skipNextChkRef = useRef<{ cellKey: string; at: number } | null>(null);

  const errorsByRow = useMemo(() => {
    const out: Record<string, Partial<Record<string, string>>> = {};

    rows.forEach((r, idx) => {
      const rid = rowId(r, idx);
      const errs: Partial<Record<string, string>> = {};

      // required validation
      for (const c of columns) {
        const k = colKey(c);
        if (!k) continue;
        if (!(c as any).required) continue;
        if (isEmpty((r as any)[k])) errs[k] = `${colLabel(c)} is required`;
      }

      // custom validation
      if (validateRow) {
        const custom = validateRow(r) || {};
        Object.assign(errs, custom);
      }

      if (Object.keys(errs).length) out[rid] = errs;
    });

    return out;
  }, [rows, columns, validateRow]);

  const hasAnyErrors = Object.keys(errorsByRow).length > 0;

  return (
    <div className="border bg-[hsl(var(--card))] rounded-none">
      {/* header */}
      <div className="px-3 py-2 border-b flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{title}</div>
          <div className="text-xs text-muted-foreground truncate">
            {subtitle}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasAnyErrors && (
            <div className="flex items-center gap-1 text-xs text-destructive border border-destructive/40 bg-destructive/5 px-2 py-1 rounded-none">
              <AlertTriangle className="w-4 h-4" />
              Fix required fields
            </div>
          )}

          <div className="text-xs text-muted-foreground border px-2 py-1 rounded-none">
            Rows:{" "}
            <span className="text-foreground font-medium">{rows.length}</span>
            {typeof maxRows === "number" ? (
              <span className="text-muted-foreground"> / {maxRows}</span>
            ) : null}
          </div>

          <button
            type="button"
            className={cn(
              "btn-pressable border px-3 py-1.5 text-xs flex ",
              "items-center gap-2 rounded-none hover:bg-[hsl(var(--primary))] hover:text-white hover:border-[hsl(var(--primary))]",
              (readonly ||
                (typeof maxRows === "number" && rows.length >= maxRows)) &&
                "opacity-50 pointer-events-none",
            )}
            onClick={addRow}
            title="Add row"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      {/* grid */}
      <div className="w-full overflow-auto">
        {/* header row */}
        <div
          className="sticky top-0 z-[1] border-b bg-[hsl(var(--background))]"
          style={{ display: "grid", gridTemplateColumns: template }}
        >
          {showSno && (
            <div className="px-2 py-2 text-xs font-medium text-muted-foreground border-r">
              S.No
            </div>
          )}

          {columns.map((c, i) => {
            const k = colKey(c) || `col_${i}`;
            return (
              <div
                key={k}
                className="px-2 py-2 text-xs font-medium text-muted-foreground border-r"
              >
                {colLabel(c)}
                {(c as any).required ? (
                  <span className="text-destructive font-bold"> *</span>
                ) : null}
              </div>
            );
          })}

          <div className="px-2 py-2 text-xs font-medium text-muted-foreground">
            Actions
          </div>
        </div>

        {/* body rows */}
        <div className="divide-y">
          {rows.map((r, idx) => {
            const rid = rowId(r, idx);
            const rowErrs = errorsByRow[rid] || {};

            return (
              <div
                key={rid}
                className="bg-[hsl(var(--card))]"
                style={{ display: "grid", gridTemplateColumns: template }}
              >
                {showSno && (
                  <div className="px-2 py-2 text-xs text-muted-foreground border-r flex items-center">
                    {idx + 1}
                  </div>
                )}

                {/* ✅ cells */}
                {columns.map((c, i) => {
                  const k = colKey(c);
                  if (!k)
                    return <div key={`empty_${i}`} className="border-r" />;

                  const err = rowErrs[k];
                  const opts = columnOptions(c);

                  // ✅ stable unique name for this cell
                  const baseName = `${rid}.${k}`;
                  const chkName = `chk${baseName}`; // keep as your current pattern
                  const cellKey = `${rid}.${k}`;

                  const field: any = {
                    ...(c as any),
                    name: baseName,
                    label: colLabel(c),
                    value: (r as any)[k] ?? null,
                    col: 12,

                    // ✅ FileViewInput reads this
                    [chkName]:
                      typeof (r as any)[`chk_${k}`] === "boolean"
                        ? (r as any)[`chk_${k}`]
                        : !!(r as any)[k],

                    // ✅ inject dropdown options for combo/select/multiselect
                    ...(opts.length ? { options: opts } : {}),
                    _dropdownLoading: isDropdownLoadingFor(c),

                    ...((c as any).fieldOverrides || {}),
                  };

                  return (
                    <div
                      key={k}
                      className={cn(
                        "border-r px-0.5 py-0.5",
                        err ? "bg-destructive/5" : "bg-transparent",
                        (c as any).cellClassName,
                      )}
                    >
                      <div
                        className={cn(
                          "border border-[hsl(var(--border))] text-xs bg-[hsl(var(--background))] px-1 rounded-none",
                          err && "border-destructive",
                        )}
                      >
                        <div
                          className={cn(
                            "text-xs rounded-none",
                            "h-7 flex items-center",
                          )}
                        >
                          <FieldRenderer
                            field={field}
                            onChange={(name: string, value: FieldValue) => {
                              if (name === baseName) {
                                if ((c as any).type === "file-view") {
                                  const f =
                                    (typeof File !== "undefined" &&
                                      value instanceof File &&
                                      value) ||
                                    ((value as any)?.file instanceof File
                                      ? (value as any).file
                                      : null);

                                  if (f) {
                                    // swallow the immediate auto chk-change that may follow
                                    skipNextChkRef.current = {
                                      cellKey,
                                      at: Date.now(),
                                    };

                                    patchRow(idx, {
                                      [k]: {
                                        file: f,
                                        url: URL.createObjectURL(f),
                                      },
                                      [`chk_${k}`]: true,
                                    });
                                    return;
                                  }
                                }

                                patchRow(idx, { [k]: value });
                                return;
                              }

                              if (name === chkName) {
                                const s = skipNextChkRef.current;
                                if (
                                  s &&
                                  s.cellKey === cellKey &&
                                  value === true &&
                                  Date.now() - s.at < 1500
                                ) {
                                  skipNextChkRef.current = null;
                                  return;
                                }
                                skipNextChkRef.current = null;
                                patchRow(idx, { [`chk_${k}`]: value === true });
                                return;
                              }
                            }}
                          />
                        </div>
                      </div>

                      {err ? (
                        <div className="mt-1 text-[10px] text-destructive">
                          {err}
                        </div>
                      ) : null}
                    </div>
                  );
                })}

                {/* actions */}
                <div className="px-2 py-2 flex items-center gap-1">
                  {allowDuplicate && (
                    <IconButton
                      title="Duplicate row"
                      onClick={() => duplicateRow(idx)}
                      disabled={readonly}
                      className={cn(
                        "px-2 py-1 flex items-center justify-center rounded-none",
                        readonly && "opacity-50 pointer-events-none",
                      )}
                    >
                      <Copy className="w-4 h-4" />
                    </IconButton>
                  )}

                  {allowDelete && (
                    <IconButton
                      title="Delete row"
                      onClick={() => deleteRow(idx)}
                      disabled={readonly}
                      className={cn(
                        "px-2 py-1 flex items-center justify-center rounded-none",
                        readonly && "opacity-50 pointer-events-none",
                      )}
                    >
                      <Trash2 className="w-4 h-4" />
                    </IconButton>
                  )}
                </div>
              </div>
            );
          })}

          {!rows.length && (
            <div className="px-3 py-6 text-xs text-muted-foreground">
              No rows yet. Click{" "}
              <span className="font-medium text-foreground">Add</span> to start.
            </div>
          )}
        </div>
      </div>

      {/* footer (optional) */}
      {footerRight ? (
        <div className="border-t px-3 py-2 flex items-center justify-end">
          {footerRight}
        </div>
      ) : null}
    </div>
  );
}
