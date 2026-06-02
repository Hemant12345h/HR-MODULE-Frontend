"use client";

import React from "react";
import { ColumnDef } from "./types";
import { classNames } from "./utils/classNames";
import { motion } from "framer-motion";

import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";

interface DTHeaderCellProps {
  col: ColumnDef;
  index: number;

  isSorted: boolean;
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

export default function DTHeaderCell({
  col,
  index,
  isSorted,
  sortDir,
  onToggleSort,
  onMouseDownResize,
  reorder,
}: DTHeaderCellProps) {
  const isDragging = reorder.dragColIndex === index;
  const isDragOver = reorder.overColIndex === index;

  // SELECT ICON
  let Icon: any = ArrowUpDown; // default for ALL non-sorted

  if (isSorted) {
    if (sortDir === "asc") Icon = ArrowUp;
    else if (sortDir === "desc") Icon = ArrowDown;
  }

  return (
    <div
      className={classNames(
        "group flex items-center select-none relative",
        "border-l border-[hsl(var(--border))]",
        isDragging && "opacity-40",
        isDragOver && "bg-blue-200/40"
      )}
      draggable
      onDragStart={() => reorder.startDrag(index)}
      onDragOver={(e) => {
        e.preventDefault();
        reorder.dragOver(index);
      }}
      onDrop={() => reorder.drop()}
      style={{
        width: col.width,
        minWidth: col.width,
        maxWidth: col.width,
      }}
    >
      {/* LABEL + SORT ICON */}
      <div
        className="flex-1 flex items-center gap-1 px-3 py-2 cursor-pointer"
        onClick={() => onToggleSort(col.key)}
      >
        <span className="font-semibold whitespace-nowrap">
          {col.label}
        </span>

        {/* Always show an icon */}
        <motion.span
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          className={classNames(
            "text-[hsl(var(--foreground))]",
            !isSorted && "opacity-50 group-hover:opacity-80"
          )}
        >
          <Icon size={14} />
        </motion.span>
      </div>

      {/* RESIZER */}
      <div
        onMouseDown={(e) => onMouseDownResize(e, index)}
        className={classNames(
          "absolute right-0 top-0 h-full w-1 cursor-col-resize",
          "hover:bg-[hsl(var(--primary-foreground))]/40"
        )}
      />
    </div>
  );
}
