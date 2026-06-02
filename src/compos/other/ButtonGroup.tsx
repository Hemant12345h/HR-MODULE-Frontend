// src/compos/other/ButtonGroup.tsx

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { ButtonProps } from "@/components/ui/button";
import { ACTION_ICONS } from "@/config/icons";

export interface ActionBtn {
  key: string;
  label: string;
  disabled?: boolean;
  title?: string;
  icon?: string | React.ComponentType<{ className?: string; size?: number }>;
  className?: string;
  activeClassName?: string;
  variant?: ButtonProps["variant"];
}

interface ButtonGroupProps {
  buttons: ActionBtn[];
  activeKey: string;
  onAction: (key: string) => void;

  orientation?: "row" | "col";
  className?: string;
  preset?: "tabs" | "outline";
}

export default function ButtonGroup({
  buttons,
  activeKey,
  onAction,
  orientation = "row",
  className,
  preset = "tabs",
}: ButtonGroupProps) {
  const wrapCls =
    preset === "outline"
      ? "flex items-center gap-2"
      : orientation === "col"
        ? "flex flex-col gap-2"
        : "flex flex-wrap gap-4";

  return (
    <div className={cn(wrapCls, className)}>
      {buttons.map((btn) => {
        const active = String(btn.key) === String(activeKey);

        let IconNode: React.ReactNode = null;
        if (typeof btn.icon === "string") {
          const IconComp = ACTION_ICONS[btn.icon];
          IconNode = IconComp ? <IconComp className="h-4 w-4" /> : null;
        } else if (btn.icon) {
          const IconComp = btn.icon;
          IconNode = <IconComp className="h-4 w-4" />;
        }

        const variant: ButtonProps["variant"] =
          btn.variant ?? (preset === "outline" ? (active ? "default" : "outline") : "ghost");

        const baseBtn =
          preset === "outline"
            ? "rounded-none h-8 text-xs px-3"
            : cn(
                "text-xs font-medium transition-colors btn-pressable",
                "rounded-none shadow-none",
                "border-b-[3px] px-1",
                "hover:text-[hsl(var(--primary))]",
                "disabled:opacity-50 disabled:pointer-events-none",
                orientation === "col" && "justify-start w-full border-b-0",
              );

        const activeDefault =
          preset === "outline"
            ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))]"
            : "border-green-600 text-green-700 dark:text-green-400";

        const inactiveDefault =
          preset === "outline"
            ? "bg-transparent"
            : "border-transparent";

        const firstLetter =
          String(btn.label || "").trim().slice(0, 1).toUpperCase() || "•";

        return (
          <Button
            key={btn.key}
            variant={variant}
            disabled={!!btn.disabled}
            onClick={() => onAction(btn.key)}
            title={btn.title ?? btn.label}
            className={cn(
              baseBtn,
              inactiveDefault,
              active && cn(activeDefault, btn.activeClassName),
              btn.className,
            )}
          >
            <span className="flex items-center gap-1.5">
              <span className="md:hidden inline-flex items-center justify-center">
                {IconNode ? IconNode : <span className="font-semibold">{firstLetter}</span>}
              </span>

              <span className="hidden md:inline-flex items-center gap-1.5">
                {IconNode}
                <span>{btn.label}</span>
              </span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}