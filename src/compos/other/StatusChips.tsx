// erp-frontend/src/compos/other/StatusChips.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";

type Props<K extends string> = {
  items: readonly K[];
  value: K;
  onChange: (k: K) => void;
  className?: string;
  chipClassName?: string;
  getLabel?: (k: K) => string;
  onItemClick?: (k: K) => void;
  layout?: "auto" | "equal" | "fixed";
  fixedChipWidth?: string;
  orientation?: "horizontal" | "vertical";
};

export default function StatusChips<K extends string>({
  items,
  value,
  onChange,
  className,
  chipClassName,
  getLabel,
  onItemClick,
  layout = "equal",
  fixedChipWidth = "160px",
  orientation = "horizontal",
}: Props<K>) {
  const labelOf =
    getLabel ??
    ((k: K) => {
      const s = String(k ?? "");
      if (s === "ALL") return "All";
      if (!s) return "";
      return `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
    });

  const getChipWidthClass = () => {
    if (layout === "auto") return "w-auto";
    if (layout === "fixed") return "shrink-0";
    return "flex-1 min-w-0";
  };

  return (
    <div
      className={cn(
        "sd-chips gap-1 w-full",
        orientation === "vertical" ? "flex flex-col" : "flex flex-row flex-wrap",
        className
      )}
      aria-label="Status chips"
    >
      {items.map((k) => {
        const on = value === k;
        return (
          <button
            key={k}
            type="button"
            onClick={() => {
              onChange(k);
              onItemClick?.(k);
            }}
            style={layout === "fixed" ? { width: fixedChipWidth } : undefined}
            className={cn(
              "border text-[11px] rounded-none px-2 py-[2px] h-7 inline-flex items-center justify-center text-center",
              "whitespace-nowrap",
              getChipWidthClass(),
              on
                ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]"
                : "bg-[hsl(var(--card))]",
              chipClassName
            )}
            title={labelOf(k)}
          >
            {labelOf(k)}
          </button>
        );
      })}
    </div>
  );
}