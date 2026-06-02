"use client";

import React from "react";
import { ColumnDef, RowData } from "./types";
import { classNames } from "./utils/classNames";

interface DTCellProps {
  col: ColumnDef;
  row: RowData;
}

export default function DTCell({ col, row }: DTCellProps) {
  const value = row[col.key];

  // optional custom renderer from backend or FE
  const render =
    (col as any).render?.(value, row) ??
    (value === null || value === undefined ? "-" : String(value));

  return (
    <div
      className={classNames(
        "flex items-center px-3 overflow-hidden text-ellipsis",
        col.align === "center" && "justify-center",
        col.align === "right" && "justify-end",
        col.align === "left" && "justify-start"
      )}
      style={{
        width: col.width,
        minWidth: col.width,
        maxWidth: col.width,
        whiteSpace: "nowrap",
      }}
      title={typeof render === "string" ? render : undefined}
    >
      {render}
    </div>
  );
}
