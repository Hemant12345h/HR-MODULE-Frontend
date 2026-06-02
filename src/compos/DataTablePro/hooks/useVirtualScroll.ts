// DataTablePro/hooks/useVirtualScroll.ts
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { RowData } from "../types";

interface UseVirtualScrollConfig {
  rows: RowData[];
  rowHeight?: number;         // px, default 44
  overscan?: number;          // extra rows above/below
}

export function useVirtualScroll({
  rows,
  rowHeight = 44,
  overscan = 6,
}: UseVirtualScrollConfig) {
  
  /* ------------------------------------------------------------------
     Container reference (the scroll window)
  ------------------------------------------------------------------ */
  const containerRef = useRef<HTMLDivElement | null>(null);

  /* ------------------------------------------------------------------
     Virtual indices
  ------------------------------------------------------------------ */
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = rows.length * rowHeight;

  const startIndex = Math.max(
    0,
    Math.floor(scrollTop / rowHeight) - overscan
  );

  const endIndex = Math.min(
    rows.length,
    Math.ceil((scrollTop + (containerRef.current?.clientHeight || 0)) / rowHeight) +
      overscan
  );

  /* ------------------------------------------------------------------
     On scroll → update scrollTop
  ------------------------------------------------------------------ */
  const onScroll = useCallback(() => {
    if (!containerRef.current) return;
    setScrollTop(containerRef.current.scrollTop);
  }, []);

  /* ------------------------------------------------------------------
     Attach scroll listener
  ------------------------------------------------------------------ */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  /* ------------------------------------------------------------------
     Calculate offset for first item
  ------------------------------------------------------------------ */
  const offsetY = startIndex * rowHeight;

  /* ------------------------------------------------------------------
     Slice visible items
  ------------------------------------------------------------------ */
  const visibleRows = rows.slice(startIndex, endIndex);

  return {
    containerRef,
    visibleRows,     // row subset
    totalHeight,     // full "fake height"
    offsetY,         // translateY for first block
    startIndex,
    endIndex,
  };
}
