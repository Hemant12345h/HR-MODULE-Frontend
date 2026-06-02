"use client";

import React from "react";
import { RowData, ColumnDef } from "./types";
import { classNames } from "./utils/classNames";
import { rowHighlight } from "./utils/animation";
import { motion } from "framer-motion";
import DTMenuCell from "./DTMenuCell";

interface DTRowProps {
  row: RowData;
  index: number;
  columns: ColumnDef[];
  actions: string[];
  selectedRowId: string | number | null;
  setSelectedRowId: (id: string | number | null) => void;
  onRowAction?: (action: string, row: RowData) => void;
  getPrimaryAction: (row: RowData) => string | null;
}

export default function DTRow({
  row,
  index,
  columns,
  actions,
  selectedRowId,
  setSelectedRowId,
  onRowAction,
  getPrimaryAction,
}: DTRowProps) {
  const isSelected =
    selectedRowId != null &&
    row.id != null &&
    String(selectedRowId) === String(row.id);

  const handleDblClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const primary = getPrimaryAction(row);
    if (primary) onRowAction?.(primary, row);
  };

  return (
    <motion.div
      variants={rowHighlight}
      animate={isSelected ? "active" : "initial"}
      onDoubleClick={handleDblClick}
      onClick={() => setSelectedRowId(row.id ?? null)}
      className={classNames(
        "flex w-full border-b border-[hsl(var(--border))]",
        "transition-colors cursor-pointer",
        !isSelected && "hover:bg-[hsl(var(--muted))]",
        isSelected && "bg-green-200 dark:bg-green-900/80"
      )}
      style={{
        minWidth: "800px",
        height: "40px",
      }}
    >
      {/* FIXED ACTION COL */}
      <div
        className="flex items-center justify-center px-1"
        style={{ width: 20, minWidth: 20, maxWidth: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <DTMenuCell
          row={row}
          actions={actions}
          setSelectedRowId={setSelectedRowId}
          onRowAction={onRowAction}
        />
      </div>

      {/* DATA CELLS */}
      {columns.map((col) => (
        <div
          key={col.key}
          className="flex items-center px-3 whitespace-nowrap overflow-hidden"
          style={{
            width: col.width,
            minWidth: col.width,
            maxWidth: col.width,
            textAlign: col.align || "left",
          }}
        >
          {String(row[col.key] ?? "-")}
        </div>
      ))}
    </motion.div>
  );
}
