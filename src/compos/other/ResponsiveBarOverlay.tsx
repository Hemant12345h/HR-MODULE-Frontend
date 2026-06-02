// erp-frontend/src/compos/other/ResponsiveBarOverlay.tsx
"use client";

import React, { useMemo, useState, type ReactNode } from "react";
import { MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export type ResponsiveBarCtx = {
  open: boolean;
  toggle: () => void;
  close: () => void;
  setOpen: (v: boolean) => void;
};

type NodeOrFn = ReactNode | ((ctx: ResponsiveBarCtx) => ReactNode);

type Props = {
  className?: string;
  left: NodeOrFn;
  right: NodeOrFn;
  menuAriaLabel?: string;
  menuBtnClassName?: string;
};

export default function ResponsiveBarOverlay({
  className,
  left,
  right,
  menuAriaLabel = "Open filters",
  menuBtnClassName,
}: Props) {
  const [open, setOpen] = useState(false);

  const ctx = useMemo<ResponsiveBarCtx>(
    () => ({
      open,
      setOpen,
      toggle: () => setOpen((v) => !v),
      close: () => setOpen(false),
    }),
    [open]
  );

  const leftNode = typeof left === "function" ? (left as any)(ctx) : left;
  const rightNode = typeof right === "function" ? (right as any)(ctx) : right;

  return (
    <div className={cn("sd-rbo", className)}>
      <div className="sd-rbo__row">
        <div className="sd-rbo__left">{leftNode}</div>

        <button
          type="button"
          aria-label={menuAriaLabel}
          className={cn("sd-rbo__menuBtn", menuBtnClassName)}
          onClick={ctx.toggle}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        {/* ✅ desktop only (CSS hides on mobile) */}
        <div className="sd-rbo__right">{rightNode}</div>
      </div>

      {/* ✅ overlay only when open */}
      {open && (
        <div className="sd-rbo__overlay is-open" onClick={ctx.close}>
          <div className="sd-rbo__panel" onClick={(e) => e.stopPropagation()}>
            <div className="sd-rbo__panelInner">{rightNode}</div>
          </div>
        </div>
      )}
    </div>
  );
}
