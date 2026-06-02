// hrm-frontend/src/compos/other/MobileActionsSidebar.tsx
"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent } from "@/components/ui/sheet";

type Btn = {
  key: string;
  label: string;
  icon?: any;
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;

  headerTitle: string;
  headerSubtitle?: string;

  children?: React.ReactNode;

  className?: string;
};

export default function MobileActionsSidebar({
  open,
  onOpenChange,
  headerTitle,
  headerSubtitle,
  children,
  className,
}: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className={cn("w-[280px] p-0 rounded-none", className)}>
        <div className="border-b p-3 bg-[hsl(var(--background))]">
          <div className="text-sm font-semibold">{headerTitle}</div>
          {headerSubtitle ? (
            <div className="text-xs text-muted-foreground mt-0.5">
              {headerSubtitle}
            </div>
          ) : null}
        </div>

        <div className="p-3">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
