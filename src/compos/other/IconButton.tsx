// src\compos\other\IconButton.tsx

"use client";

import React from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "red" | "orange" | "green";

export default function IconButton({
  children,
  onClick,
  title,
  danger,
  tone,
  disabled,
  className,
}: {
  children: React.ReactNode;
  onClick: (e?: React.MouseEvent<HTMLButtonElement>) => void; // ✅ optional event
  title?: string;
  danger?: boolean; // legacy (maps to red)
  tone?: Tone; // ✅ new
  disabled?: boolean;
  className?: string;
}) {
  const t: Tone = danger ? "red" : tone || "primary";

  const hover =
    t === "red"
      ? "hover:bg-red-600 hover:text-white hover:border-red-600"
      : t === "orange"
      ? "hover:bg-orange-500 hover:text-white hover:border-orange-500"
      : t === "green"
      ? "hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
      : "hover:bg-[hsl(var(--primary))] hover:text-white hover:border-[hsl(var(--primary))]";

  return (
    <button
      type="button"
      title={title}
      onClick={(e) => onClick?.(e)}
      disabled={disabled}
      className={cn(
        "btn-pressable border p-1 transition-colors disabled:opacity-50 disabled:pointer-events-none",
        hover,
        className
      )}
    >
      {children}
    </button>
  );
}
