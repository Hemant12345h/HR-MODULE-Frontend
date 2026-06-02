// erp-frontend\src\compos\DynamicForms\FieldShell.tsx

"use client";

import { HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function FieldShell({
  label,
  required,
  helperRight,
  help,
  helpText,
  children,
}: {
  label?: string;
  required?: boolean;
  helperRight?: string;
  help?: boolean;
  helpText?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative rounded flex-1 border border-[hsl(var(--border))] px-1 pt-4 pb-1 bg-[hsl(var(--background))]">
      {label && (
        <div className="absolute -top-2 left-3 flex items-center gap-1 px-1 bg-[hsl(var(--background))] text-[11px] text-muted-foreground">
          <span>{label}</span>
          {required && <span className="text-destructive font-bold">*</span>}

          {help && helpText && (
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="w-3 h-3 cursor-pointer" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[250px] text-xs">
                {helpText}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      )}

      {children}

      {helperRight && (
        <div className="mt-1 text-[10px] text-muted-foreground text-right">
          {helperRight ?? ""}
        </div>
      )}
    </div>
  );
}
