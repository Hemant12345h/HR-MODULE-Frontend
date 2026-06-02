// src/compos/other/SmartDatePicker.tsx

"use client";

import { useState, useMemo, useEffect } from "react";
import { format } from "date-fns";
import { ChevronDown } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

export type DateRangeValue = {
  from?: string;
  to?: string;
};

export interface SmartDatePickerProps {
  mode?: "single" | "range";
  value?: string | DateRangeValue;
  border?: boolean;
  placeholder?: string;
  onChange?: (value: string | DateRangeValue) => void;
  fromYear?: number;
  toYear?: number;
  disabled?: boolean;
  showRangeActions?: boolean;
  closeOnSelect?: boolean;

  // optional, existing usage will not break
  maxRangeDays?: number;
}

export default function SmartDatePicker({
  mode = "single",
  border = false,
  value,
  placeholder = "Select date",
  onChange,
  fromYear = 1900,
  toYear = 2100,
  disabled = false,
  showRangeActions,
  closeOnSelect = true,
  maxRangeDays,
}: SmartDatePickerProps) {
  const [open, setOpen] = useState(false);

  const effectiveShowRangeActions =
    mode === "range" ? (showRangeActions ?? true) : false;

  const singleDate = useMemo(() => {
    if (mode !== "single" || typeof value !== "string") return undefined;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }, [mode, value]);

  const rangeDate = useMemo<DateRange | undefined>(() => {
    if (mode !== "range" || !value || typeof value === "string" || !value.from) {
      return undefined;
    }

    const from = new Date(value.from);
    const to = value.to ? new Date(value.to) : undefined;

    if (Number.isNaN(from.getTime())) return undefined;
    if (to && Number.isNaN(to.getTime())) return { from };

    return { from, to };
  }, [mode, value]);

  const [draftRange, setDraftRange] = useState<DateRange | undefined>(rangeDate);

  useEffect(() => {
    if (mode === "range") {
      setDraftRange(rangeDate);
    }
  }, [mode, rangeDate?.from?.getTime(), rangeDate?.to?.getTime()]);

  const hasRange = !!(
    mode === "range" &&
    draftRange &&
    (draftRange.from || draftRange.to)
  );

  const isRangeTooLong = useMemo(() => {
    if (mode !== "range" || !maxRangeDays) return false;
    if (!draftRange?.from || !draftRange?.to) return false;

    const diffDays =
      Math.floor(
        (draftRange.to.getTime() - draftRange.from.getTime()) /
          (1000 * 60 * 60 * 24),
      ) + 1;

    return diffDays > maxRangeDays;
  }, [mode, maxRangeDays, draftRange?.from, draftRange?.to]);

  const display = (() => {
    if (mode === "single") {
      return singleDate ? format(singleDate, "dd MMM yyyy") : placeholder;
    }

    if (mode === "range") {
      if (rangeDate?.from && rangeDate?.to) {
        return `${format(rangeDate.from, "dd MMM yyyy")} – ${format(
          rangeDate.to,
          "dd MMM yyyy",
        )}`;
      }
      return placeholder;
    }

    return placeholder;
  })();

  const clearRange = () => {
    setDraftRange(undefined);
    onChange?.({ from: "", to: "" });
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        if (disabled) return;
        setOpen(v);
        if (v && mode === "range") setDraftRange(rangeDate);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          className={cn(
            "w-full justify-between rounded-sm pl-2 h-7",
            mode === "range" && "min-w-[210px]",
            "border-0 shadow-none bg-transparent hover:bg-[hsl(var(--primary))] hover:text-white hover:border-[hsl(var(--primary))]",
            !value && "text-muted-foreground",
            border ? "border px-1 bg-[hsl(var(--card))]" : "border-0",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        >
          <span className="truncate">{display}</span>
          <ChevronDown className="h-4 w-4 opacity-70" />
        </Button>
      </PopoverTrigger>

      {!disabled && (
        <PopoverContent
          data-rightsidebar-ignore="notifications"
          className="w-auto p-0"
          align="start"
        >
          {mode === "single" && (
            <Calendar
              mode="single"
              selected={singleDate}
              captionLayout="dropdown"
              fromYear={fromYear}
              toYear={toYear}
              onSelect={(d) => {
                if (!d) {
                  onChange?.("");
                  return;
                }

                onChange?.(format(d, "yyyy-MM-dd"));
                if (closeOnSelect) setOpen(false);
              }}
              initialFocus
            />
          )}

          {mode === "range" && (
            <div className="p-0">
              <Calendar
                mode="range"
                selected={draftRange}
                captionLayout="dropdown"
                fromYear={fromYear}
                toYear={toYear}
                onSelect={(d) => {
                  setDraftRange(d);

                  if (
                    !effectiveShowRangeActions &&
                    closeOnSelect &&
                    d?.from &&
                    d?.to
                  ) {
                    const diffDays =
                      Math.floor(
                        (d.to.getTime() - d.from.getTime()) /
                          (1000 * 60 * 60 * 24),
                      ) + 1;

                    if (maxRangeDays && diffDays > maxRangeDays) return;

                    onChange?.({
                      from: format(d.from, "yyyy-MM-dd"),
                      to: format(d.to, "yyyy-MM-dd"),
                    });

                    setOpen(false);
                  }
                }}
                initialFocus
              />

              {effectiveShowRangeActions && (
                <div className="border-t p-2 flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    {maxRangeDays ? (
                      <span
                        className={cn(
                          "text-[11px]",
                          isRangeTooLong
                            ? "text-red-500"
                            : "text-muted-foreground",
                        )}
                      >
                        Max {maxRangeDays} days allowed
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-7 px-2 rounded-none"
                      onClick={() => {
                        clearRange();
                        setOpen(false);
                      }}
                      disabled={!hasRange}
                    >
                      Clear
                    </Button>

                    <Button
                      type="button"
                      className="h-7 px-2 rounded-none"
                      onClick={() => {
                        if (isRangeTooLong) return;

                        onChange?.({
                          from: draftRange?.from
                            ? format(draftRange.from, "yyyy-MM-dd")
                            : "",
                          to: draftRange?.to
                            ? format(draftRange.to, "yyyy-MM-dd")
                            : "",
                        });

                        setOpen(false);
                      }}
                      disabled={!(draftRange?.from && draftRange?.to) || isRangeTooLong}
                    >
                      Select
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </PopoverContent>
      )}
    </Popover>
  );
}