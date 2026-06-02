// DataTablePro/hooks/usePersistColumns.ts
"use client";

import { useEffect, useCallback } from "react";
import { ColumnDef } from "../types";

interface UsePersistColumnsArgs {
  tableKey: string;                // unique per-table
  columns: ColumnDef[];
  setColumns: (cols: ColumnDef[]) => void;
}

/**
 * Persist column widths & order in localStorage
 * Example key: "DTPro:employees-columns"
 */
export function usePersistColumns({
  tableKey,
  columns,
  setColumns,
}: UsePersistColumnsArgs) {

  const storageKey = `DTPro:${tableKey}:columns`;

  /* ------------------------------------------------------------------
     LOAD on mount
  ------------------------------------------------------------------ */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;

      const parsed = JSON.parse(saved);

      // Validate array structure
      if (Array.isArray(parsed)) {
        setColumns(parsed);
      }
    } catch (err) {
      console.warn("Failed to load DataTable column layout", err);
    }
  }, [storageKey, setColumns]);

  /* ------------------------------------------------------------------
     SAVE whenever columns change
  ------------------------------------------------------------------ */
  const save = useCallback(
    (cols: ColumnDef[]) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(cols));
      } catch (err) {
        console.warn("Failed to persist DataTable column layout", err);
      }
    },
    [storageKey]
  );

  /* ------------------------------------------------------------------
     Watch columns array changes
  ------------------------------------------------------------------ */
  useEffect(() => {
    if (!columns || columns.length === 0) return;
    save(columns);
  }, [columns, save]);

  return null; // hook returns nothing, operates behind the scenes
}
