// src/views/org/superadmin/formbuilder/parts/PreviewDrawer.tsx
"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function PreviewDrawer({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[96vw] max-h-[90vh] min-w-[96vw] min-h-[90vh] flex flex-col">
        <DialogHeader className="p-2">
          <DialogTitle>Preview: {title || "-"}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[88vh] overflow-auto">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
