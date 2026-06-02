// DataTablePro/hooks/useColumnReorder.ts
"use client";

import { useState, useCallback } from "react";
import { ColumnDef } from "../types";

interface UseColumnReorderArgs {
  columns: ColumnDef[];
  setColumns: (cols: ColumnDef[]) => void;
}

export function useColumnReorder({ columns, setColumns }: UseColumnReorderArgs) {
  const [dragColIndex, setDragColIndex] = useState<number | null>(null);
  const [overColIndex, setOverColIndex] = useState<number | null>(null);

  /* ----------------------------------------------------------
     Start dragging a column
  ---------------------------------------------------------- */
  const startDrag = useCallback((index: number) => {
    setDragColIndex(index);
  }, []);

  /* ----------------------------------------------------------
     Dragging over another column
  ---------------------------------------------------------- */
  const dragOver = useCallback((index: number) => {
    setOverColIndex(index);
  }, []);

  /* ----------------------------------------------------------
     Drop → reorder array
  ---------------------------------------------------------- */
  const drop = useCallback(() => {
    if (
      dragColIndex === null ||
      overColIndex === null ||
      dragColIndex === overColIndex
    ) {
      setDragColIndex(null);
      setOverColIndex(null);
      return;
    }

    const updated = [...columns];
    const [removed] = updated.splice(dragColIndex, 1);
    updated.splice(overColIndex, 0, removed);

    setColumns(updated);

    setDragColIndex(null);
    setOverColIndex(null);
  }, [dragColIndex, overColIndex, columns, setColumns]);

  return {
    dragColIndex,
    overColIndex,
    startDrag,
    dragOver,
    drop,
  };
}
