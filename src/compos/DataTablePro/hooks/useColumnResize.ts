// DataTablePro/hooks/useColumnResize.ts
"use client";

import { useCallback, useRef, useEffect } from "react";
import { ColumnDef } from "../types";
import { applyColumnResize } from "../utils/widthEngine";

interface UseColumnResizeArgs {
  columns: ColumnDef[];
  setColumns: (cols: ColumnDef[]) => void;
}

export function useColumnResize({ columns, setColumns }: UseColumnResizeArgs) {
  const activeColIndex = useRef<number | null>(null);
  const startX = useRef(0);

  // keep latest columns in a ref so onMouseMove doesn't depend on them
  const columnsRef = useRef<ColumnDef[]>(columns);
  useEffect(() => {
    columnsRef.current = columns;
  }, [columns]);

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      if (activeColIndex.current === null) return;

      const deltaX = e.clientX - startX.current;
      startX.current = e.clientX;

      const updated = applyColumnResize(
        columnsRef.current,
        activeColIndex.current,
        deltaX
      );
      setColumns(updated); // only local width update
    },
    [setColumns]
  );

  const onMouseUp = useCallback(() => {
    activeColIndex.current = null;

    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  }, [onMouseMove]);

  const onMouseDown = useCallback(
    (e: React.MouseEvent, index: number) => {
      e.preventDefault();
      e.stopPropagation();

      activeColIndex.current = index;
      startX.current = e.clientX;

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [onMouseMove, onMouseUp]
  );

  return {
    onMouseDownResize: onMouseDown,
  };
}
