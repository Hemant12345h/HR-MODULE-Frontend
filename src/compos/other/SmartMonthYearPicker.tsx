// src\compos\other\SmartMonthYearPicker.tsx

"use client";

import { useMemo, useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SmartMonthYearPickerProps {
  value?: string; // "YYYY-MM"
  placeholder?: string;
  disabled?: boolean;
  startYear?: number;
  endYear?: number;
  onChange?: (value: string) => void;
}

const MONTHS = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

export default function SmartMonthYearPicker({
  value,
  placeholder = "Select month & year",
  disabled = false,
  startYear = 2000,
  endYear = new Date().getFullYear() + 10,
  onChange,
}: SmartMonthYearPickerProps) {
  const [open, setOpen] = useState(false);

  const years = useMemo(() => {
    const from = Math.min(startYear, endYear);
    const to = Math.max(startYear, endYear);
    return Array.from({ length: to - from + 1 }, (_, i) => String(to - i));
  }, [startYear, endYear]);

  const [yearVal, monthVal] = value?.split("-") ?? ["", ""];

  const display = useMemo(() => {
    if (!yearVal || !monthVal) return placeholder;
    const month = MONTHS.find((m) => m.value === monthVal);
    return month ? `${month.label} ${yearVal}` : placeholder;
  }, [monthVal, yearVal, placeholder]);

  const selectValue = (year: string, month: string) => {
    if (disabled) return;
    const final = `${year}-${month}`;
    onChange?.(final);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        if (disabled) return;
        setOpen(v);
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        className={cn(
          "w-full rounded-md px-3 py-0.5 text-left",
          "flex items-center justify-between bg-background border min-h-9",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        <span className={cn(!value && "text-muted-foreground")}>{display}</span>
        <ChevronsUpDown size={16} />
      </PopoverTrigger>

      {!disabled && (
        <PopoverContent className="p-3 w-[320px]">
          <div className="flex gap-3">
            <div className="flex-1 max-h-72 overflow-y-auto border rounded-md p-2">
              {MONTHS.map((m) => (
                <div
                  key={m.value}
                  className={cn(
                    "px-2 py-1 cursor-pointer rounded-md text-sm",
                    "hover:bg-accent hover:text-accent-foreground",
                    monthVal === m.value && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => selectValue(yearVal || String(new Date().getFullYear()), m.value)}
                >
                  {m.label}
                </div>
              ))}
            </div>

            <div className="flex-1 max-h-72 overflow-y-auto border rounded-md p-2">
              {years.map((y) => (
                <div
                  key={y}
                  className={cn(
                    "px-2 py-1 cursor-pointer rounded-md text-sm",
                    "hover:bg-accent hover:text-accent-foreground",
                    yearVal === y && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => selectValue(y, monthVal || "01")}
                >
                  {y}
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
}