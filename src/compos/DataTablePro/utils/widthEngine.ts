// DataTablePro/utils/widthEngine.ts

import { ColumnDef } from "../types";

export const DEFAULT_COL_WIDTH = 150;
export const MIN_COL_WIDTH = 80;
export const MAX_COL_WIDTH = 450;

/* ---------------------------------------------------------
   Parse incoming backend width → numeric px
--------------------------------------------------------- */
export function parseWidth(input?: string | number): number {
  if (!input) return DEFAULT_COL_WIDTH;

  if (typeof input === "number") return clampPx(input);

  const v = input.trim();

  if (v.endsWith("px")) {
    const num = Number(v.replace("px", "")) || DEFAULT_COL_WIDTH;
    return clampPx(num);
  }

  if (!isNaN(Number(v))) {
    return clampPx(Number(v));
  }

  return DEFAULT_COL_WIDTH;
}

/* ---------------------------------------------------------
   Clamp px
--------------------------------------------------------- */
export function clampPx(px: number) {
  return Math.min(MAX_COL_WIDTH, Math.max(MIN_COL_WIDTH, px));
}

/* ---------------------------------------------------------
   Normalize backend widths
--------------------------------------------------------- */
export function normalizeColumnWidths(columns: ColumnDef[]) {
  return columns.map((col) => ({
    ...col,
    width: parseWidth(col.width),
    minWidth: col.minWidth ?? MIN_COL_WIDTH,
  }));
}

/* ---------------------------------------------------------
   Elastic redistribution when table has more space
--------------------------------------------------------- */
export function expandToFill(
  columns: ColumnDef[],
  availableWidth: number
): ColumnDef[] {
  if (availableWidth <= 0) return columns;

  const totalWidth = columns.reduce((sum, c) => sum + (c.width ?? DEFAULT_COL_WIDTH), 0);

  // No expansion needed
  if (totalWidth >= availableWidth) return columns;

  const extra = availableWidth - totalWidth - 20;

  return columns.map((col) => {
    const ratio = col.width! / totalWidth;
    const expanded = col.width! + extra * ratio;

    return {
      ...col,
      width: clampPx(expanded),
    };
  });
}

/* ---------------------------------------------------------
   Resize logic
--------------------------------------------------------- */
export function applyColumnResize(columns: ColumnDef[], index: number, deltaX: number) {
  const updated = [...columns];

  const base = updated[index].width || DEFAULT_COL_WIDTH;
  const resized = clampPx(base + deltaX);

  updated[index] = { ...updated[index], width: resized };
  return updated;
}
