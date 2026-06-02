"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  open: boolean;
  size?: number; // px
};

export default function AnimatedMenuButton({
  open,
  size = 36,
  className,
  ...rest
}: Props) {
  return (
    <button
      type="button"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      className={cn(
        "inline-flex items-center justify-center",
        "btn-pressed bg-transparent text-foreground",
        "hover:bg-accent active:bg-accent/70",
        "rounded-none",
        className
      )}
      style={{ width: size, height: size }}
      {...rest}
    >
      <span className="relative block h-5 w-5">
        <span
          className={cn(
            "absolute left-0 top-1/2 h-[2px] w-full bg-current transition-all duration-200",
            open ? "translate-y-0 rotate-45" : "-translate-y-[6px] rotate-0"
          )}
        />
        <span
          className={cn(
            "absolute left-0 top-1/2 h-[2px] w-full bg-current transition-all duration-200",
            open ? "opacity-0" : "opacity-100"
          )}
        />
        <span
          className={cn(
            "absolute left-0 top-1/2 h-[2px] w-full bg-current transition-all duration-200",
            open ? "translate-y-0 -rotate-45" : "translate-y-[6px] rotate-0"
          )}
        />
      </span>
    </button>
  );
}
