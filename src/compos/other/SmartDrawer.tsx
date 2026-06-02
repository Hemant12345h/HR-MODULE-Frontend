// erp-frontend/src/compos/other/SmartDrawer.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

type SmartDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  title?: string;
  subtitle?: string;

  side?: "right" | "left" | "top" | "bottom";
  width?: number | string; // default 780
  className?: string;

  children: React.ReactNode;

  footer?: React.ReactNode;
  showClose?: boolean;

  // ✅ NEW: control body scrolling
  bodyScroll?: boolean; // default true
};

function hasText(v?: string) {
  return !!v && v.trim().length > 0;
}

export default function SmartDrawer({
  open,
  onOpenChange,
  title,
  subtitle,
  side = "right",
  width = 780,
  className,
  children,
  footer,
  showClose = true,
  bodyScroll = true, // ✅ NEW
}: SmartDrawerProps) {
  const w = typeof width === "number" ? `${width}px` : width;

  const hasTitle = hasText(title);
  const hasSubtitle = hasText(subtitle);

  const showHeader = hasTitle;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={side}
        style={{ width: w, maxWidth: "95vw" }}
        className={cn(
          "p-0 rounded-none border-l bg-[hsl(var(--background))] flex flex-col min-h-0",
          "data-[state=open]:duration-300 data-[state=closed]:duration-300",
          "data-[state=open]:ease-out data-[state=closed]:ease-in",
          className
        )}
      >
        {showHeader ? (
          <div className="border-b flex flex-row justify-between px-3 py-2 bg-[hsl(var(--card))]">
            <SheetHeader className="space-y-0">
              <SheetTitle className="text-sm">{title}</SheetTitle>
              {hasSubtitle ? (
                <SheetDescription className="text-[11px] text-muted-foreground">
                  {subtitle}
                </SheetDescription>
              ) : null}
            </SheetHeader>

            {showClose ? (
              <div className="mt-1.5">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none h-7 text-[11px]"
                  onClick={() => onOpenChange(false)}
                >
                  <X />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* ✅ bodyScroll toggle */}
        <div className={cn("flex-1 min-h-0", bodyScroll ? "overflow-auto" : "overflow-hidden")}>
          {children}
        </div>

        {footer ? (
          <SheetFooter className="border-t px-3 py-2 bg-[hsl(var(--card))] rounded-none">
            {footer}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}