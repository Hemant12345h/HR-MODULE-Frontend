// peoplehr/employees/assets/assetallotment/forms/AssetDocViewDrawer.tsx
"use client";

import React from "react";
import SmartDrawer from "@/compos/other/SmartDrawer";

export default function AssetDocViewDrawer({
  open,
  onOpenChange,
  title,
  url,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  url?: string;
}) {
  return (
    <SmartDrawer open={open} onOpenChange={onOpenChange} title={title} subtitle={url ? "Preview" : "No file"} width={980}>
      {!url ? (
        <div className="text-xs text-muted-foreground">No file URL found for this document.</div>
      ) : (
        <iframe
          src={url}
          className="w-full h-[82vh] border"
          title={title}
        />
      )}
    </SmartDrawer>
  );
}
