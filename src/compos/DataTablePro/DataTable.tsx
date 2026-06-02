// DataTablePro/DataTable.tsx
"use client";

import React, { useRef, useEffect, useState, useMemo } from "react";

import GlobalSearch from "./GlobalSearch";
import DTHeader from "./DTHeader";
import DTRow from "./DTRow";
import { toast } from "react-toastify";

import TablePagination from "@/compos/DataTablePro/TablePagination";
import { FileSpreadsheet, FileText } from "lucide-react";

import { useDataTable } from "./hooks/useDataTable";
import { useColumnResize } from "./hooks/useColumnResize";
import { useColumnReorder } from "./hooks/useColumnReorder";

import { expandToFill } from "./utils/widthEngine";

interface DataTableProps {
  api: string;
  bootstrapApi: string;
  tabledata?: Record<string, unknown>;
  highlightId?: string | number | null;
  storageKey?: string;    
  onRowAction?: (action: string, row: any) => void;
}

export default function DataTable({
  api,
  bootstrapApi,
  tabledata = {},
  highlightId,
  onRowAction,
}: DataTableProps) {
  /* ---------------------------------------------------------
     STABILIZE tabledata (so loadList deps don't explode)
  --------------------------------------------------------- */
  const stableTableData = useMemo(() => tabledata, []);

  /* ---------------------------------------------------------
     MAIN HOOK
  --------------------------------------------------------- */
  const {
    state,
    setColumns,
    setSelectedRowId,
    toggleSort,
    applySearch,
    changePage,
    changePageSize,
  } = useDataTable({
    api,
    bootstrapApi,
    tabledata: stableTableData,
    highlightId,
  });

  const {
    columns,
    rows,
    actions,
    total,
    page,
    pageSize,
    sortCol,
    sortDir,
    search,
    selectedRowId,
  } = state;

  /* ---------------------------------------------------------
     TABLE WIDTH OBSERVER
  --------------------------------------------------------- */
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  /* ---------------------------------------------------------
     ONE-TIME AUTO EXPAND (NO LOOP!)
  --------------------------------------------------------- */
  const didAutoFit = useRef(false);

  useEffect(() => {
    // only once
    if (didAutoFit.current) return;
    if (!containerWidth) return;
    if (columns.length === 0) return;

    const expanded = expandToFill(columns, containerWidth - 20);

    const same =
      expanded.length === columns.length &&
      expanded.every((c, i) => c.width === columns[i].width);

    if (!same) {
      setColumns(expanded);
    }

    // mark done so we never re-run
    didAutoFit.current = true;
  }, [containerWidth, columns.length, setColumns]);

  /* ---------------------------------------------------------
     RESIZE HOOK (only updates local col widths, no backend)
  --------------------------------------------------------- */
  const { onMouseDownResize } = useColumnResize({
    columns,
    setColumns,
  });

  /* ---------------------------------------------------------
     REORDER HOOK
  --------------------------------------------------------- */
  const reorder = useColumnReorder({
    columns,
    setColumns,
  });

  /* ---------------------------------------------------------
     PRIMARY ACTION FROM MASK
  --------------------------------------------------------- */
  const getPrimaryAction = (row: any) => {
    const mask = String(row.btn_mask ?? "").padEnd(actions.length, "0");
    for (let i = 0; i < actions.length; i++) {
      if (mask[i] === "1") return actions[i];
    }
    return null;
  };

  const notify = (msg: string) => {
    toast.info(msg, { position: "top-right", autoClose: 2000 });
  };

  /* ---------------------------------------------------------
     RENDER
  --------------------------------------------------------- */
  return (
    <div
      ref={containerRef}
      className="w-full h-full flex flex-col bg-[hsl(var(--card))] text-sm font-light 
                 text-[hsl(var(--foreground))] relative rounded-lg border"
    >
      {/* TOP BAR */}
      <div className="w-full flex items-center justify-between p-2 border-b bg-[hsl(var(--card))]">
        <div className="w-[250px]">
          <GlobalSearch value={search} onChange={applySearch} />
        </div>

        <div className="flex items-center gap-2">
          <button
            className="p-2 rounded-md border hover:bg-accent hover:text-white transition"
            onClick={() => notify("Excel export started")}
          >
            <FileSpreadsheet className="w-5 h-5" />
          </button>
          <button
            className="p-2 rounded-md border hover:bg-accent hover:text-white transition"
            onClick={() => notify("PDF export started")}
          >
            <FileText className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-auto relative">
        <div className="sticky top-0 z-30 bg-[hsl(var(--card))] shadow-sm">
          <DTHeader
            columns={columns}
            sortCol={sortCol}
            sortDir={sortDir}
            onToggleSort={toggleSort}
            onMouseDownResize={onMouseDownResize}
            reorder={reorder}
          />
        </div>

        <div className="flex flex-col">
          {rows.map((row, idx) => (
            <DTRow
              key={idx}
              row={row}
              index={idx}
              columns={columns}
              actions={actions}
              selectedRowId={selectedRowId}
              setSelectedRowId={setSelectedRowId}
              onRowAction={onRowAction}
              getPrimaryAction={getPrimaryAction}
            />
          ))}
        </div>
      </div>

      {/* PAGINATION */}
      <div className="border-t p-3 bg-[hsl(var(--card))]">
        <TablePagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={changePage}
          onPageSizeChange={changePageSize}
        />
      </div>
    </div>
  );
}
