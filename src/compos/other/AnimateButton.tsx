"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { Pause, Sparkles } from "lucide-react";

export type AnimateButtonProps = {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;

  name?: string;
  disabled?: boolean;

  showText?: boolean;
  label?: string;

  className?: string;

  // ✅ NEW (optional) - defaults keep old behavior
  iconOn?: LucideIcon;
  iconOff?: LucideIcon;
  titleOn?: string;
  titleOff?: string;
};

export default function AnimateButton({
  checked,
  onCheckedChange,
  name = "animation_enabled",
  disabled,
  showText = false,
  label = "Animation",
  className,

  iconOn,
  iconOff,
  titleOn,
  titleOff,
}: AnimateButtonProps) {
  const toggle = React.useCallback(() => {
    if (disabled) return;
    onCheckedChange(!checked);
  }, [disabled, onCheckedChange, checked]);

  const OnIcon = iconOn || Sparkles;
  const OffIcon = iconOff || Pause;

  const title = checked
    ? titleOn || "Animation ON"
    : titleOff || "Animation OFF";

  return (
    <div className={cn("inline-flex items-center", className)}>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={() => {}}
        className="hidden"
        readOnly
      />

      <div
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onClick={toggle}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        className={cn(
          "group inline-flex items-center gap-1.5 rounded-full border px-2 py-1",
          "select-none transition-all duration-150",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:scale-[1.02]",
          checked
            ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-200"
            : "bg-zinc-500/10 border-border text-muted-foreground",
        )}
        title={title}
      >
        <span
          className={cn(
            "inline-flex h-5 w-5 items-center justify-center rounded-full border",
            checked ? "border-emerald-500/30 bg-emerald-500/15" : "border-border bg-background/30",
          )}
        >
          {checked ? <OnIcon className="h-3.5 w-3.5" /> : <OffIcon className="h-3.5 w-3.5" />}
        </span>

        {showText && <span className="text-xs font-medium opacity-90">{label}</span>}
      </div>
    </div>
  );
}