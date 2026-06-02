// src/compos/other/LoaderCentered.tsx
"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  overlay?: boolean;
  opacity?: number;
  className?: string;
  size?: number;
  label?: string;
  sublabel?: string;
};

export default function LoaderCentered({
  overlay = false,
  opacity = 0.7,
  className,
  label = "Loading...",
  sublabel,
  size = 40,
}: Props) {
  const spinner = (
    <Loader2
      className="animate-spin text-primary"
      style={{ width: size, height: size }}
    />
  );

  if (!overlay) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full py-10 gap-2">
        {spinner}
        <div className="text-sm text-muted-foreground">{label}</div>
        {sublabel ? (
          <div className="text-xs text-muted-foreground">{sublabel}</div>
        ) : null}
      </div>
    );
  }

  const a = Math.max(0, Math.min(1, opacity));

  return (
    <div
      className={cn(
        "absolute inset-0 z-50 flex items-center justify-center",
        className,
      )}
      style={{ background: `rgba(255,255,255,${a})` }}
    >
      <div className="flex flex-col items-center justify-center gap-2 rounded-md px-4 py-3">
        {spinner}
        <div className="text-sm font-medium text-center">{label}</div>
        {sublabel ? (
          <div className="text-xs text-muted-foreground text-center">{sublabel}</div>
        ) : null}
      </div>
    </div>
  );
}