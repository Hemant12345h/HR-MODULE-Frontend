"use client";

import React from "react";
import { cn } from "@/lib/utils";

export default function ToggleIconButton({
  checked,
  onChange,
  title,
  disabled,
  className,
  children,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  title?: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={checked}
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        onChange(!checked);
      }}
      className={cn(
        "border w-7 h-7 inline-flex items-center justify-center",
        "bg-[hsl(var(--card))] hover:bg-[hsl(var(--muted))]",
        checked
          ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]"
          : "",
        disabled ? "opacity-60 cursor-not-allowed" : "",
        className
      )}
    >
      {children}
    </button>
  );
}