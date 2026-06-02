"use client";

import React from "react";
import { ColumnDef } from "./types";
import { classNames } from "./utils/classNames";
import DTHeaderCell from "./DTHeaderCell";

interface DTHeaderProps {
  columns: ColumnDef[];
  sortCol: string;
  sortDir: "asc" | "desc" | "";
  onToggleSort: (colKey: string) => void;

  onMouseDownResize: (e: React.MouseEvent, index: number) => void;

  reorder: {
    dragColIndex: number | null;
    overColIndex: number | null;
    startDrag: (index: number) => void;
    dragOver: (index: number) => void;
    drop: () => void;
  };
}

export default function DTHeader({
  columns,
  sortCol,
  sortDir,
  onToggleSort,
  onMouseDownResize,
  reorder,
}: DTHeaderProps) {
  return (
    <div
      className={classNames(
        "flex w-full sticky top-0 z-30",
        "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]",
        "border-b border-[hsl(var(--border))]"
      )}
      style={{
        minWidth: "800px",
        height: "44px",
      }}
    >
      {/* ================================
           🔹 First 20px ACTION COLUMN
         ================================ */}
      <div
        className="flex items-center justify-center select-none"
        style={{
          width: "20px",
          minWidth: "20px",
          maxWidth: "20px",
          borderRight: "1px solid hsl(var(--border))",
        }}
      />

      {/* ======================================
           🔹 DYNAMIC HEADER CELLS (Resizable + Reorder + Sort)
         ====================================== */}
      {columns.map((col, index) => (
        <DTHeaderCell
          key={col.key}
          col={col}
          index={index}
          isSorted={sortCol === col.key}
          sortDir={sortDir}
          onToggleSort={onToggleSort}
          onMouseDownResize={onMouseDownResize}
          reorder={reorder}
        />
      ))}
    </div>
  );
}
