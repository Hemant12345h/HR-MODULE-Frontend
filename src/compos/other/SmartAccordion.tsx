// src/compos/other/SmartAccordion.tsx
"use client";

import React, { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type SmartAccordionItem = {
  id: string;
  header: React.ReactNode; // header content
  content: React.ReactNode; // body content
  disabled?: boolean;
};

type Mode = "single" | "multiple";

export interface SmartAccordionProps {
  items: SmartAccordionItem[];

  /** "single" = one open at a time, "multiple" = many open */
  mode?: Mode;

  /** uncontrolled initial open ids */
  defaultOpenIds?: string[];

  /** controlled mode */
  openIds?: string[];
  onOpenChange?: (ids: string[]) => void;

  /** optional classes */
  className?: string;
  itemClassName?: string;
  headerClassName?: string;
  contentClassName?: string;

  /** hide divider between items */
  noDividers?: boolean;
}

export default function SmartAccordion({
  items,
  mode = "single",
  defaultOpenIds,
  openIds,
  onOpenChange,
  className,
  itemClassName,
  headerClassName,
  contentClassName,
  noDividers,
}: SmartAccordionProps) {
  const isControlled = Array.isArray(openIds);
  const [internalOpenIds, setInternalOpenIds] = useState<string[]>(
    () => defaultOpenIds ?? (mode === "single" && items[0]?.id ? [items[0].id] : [])
  );

  const activeIds = isControlled ? openIds! : internalOpenIds;

  function setActiveIds(next: string[]) {
    if (!isControlled) setInternalOpenIds(next);
    onOpenChange?.(next);
  }

  function toggle(id: string, disabled?: boolean) {
    if (disabled) return;

    if (mode === "single") {
      setActiveIds(activeIds.includes(id) ? [] : [id]);
    } else {
      setActiveIds(activeIds.includes(id) ? activeIds.filter((x) => x !== id) : [...activeIds, id]);
    }
  }

  const itemsMap = useMemo(() => items, [items]);

  return (
    <div className={cn("border border-[hsl(var(--border))] bg-[hsl(var(--background))]", className)}>
      {itemsMap.map((item, index) => {
        const open = activeIds.includes(item.id);
        const isLast = index === itemsMap.length - 1;

        return (
          <div
            key={item.id}
            className={cn(
              "overflow-hidden",
              !noDividers && !isLast && "border-b border-[hsl(var(--border))]",
              itemClassName
            )}
          >
            {/* NOTE: div (role=button) so we can safely place Checkbox (button) inside header */}
            <div
              role="button"
              tabIndex={item.disabled ? -1 : 0}
              onClick={() => toggle(item.id, item.disabled)}
              onKeyDown={(e) => {
                if (item.disabled) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(item.id, item.disabled);
                }
              }}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2",
                "bg-[hsl(var(--card))] text-[hsl(var(--foreground))]",
                item.disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
                headerClassName
              )}
              aria-expanded={open}
              aria-disabled={item.disabled}
            >
              <div className="flex-1 text-left">{item.header}</div>
              <div className={cn("ml-2 transition-transform", open ? "rotate-180" : "rotate-0")}>
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: "hidden" }}
                >
                  <div className={cn("px-1 py-1 bg-[hsl(var(--card))]", contentClassName)}>
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
