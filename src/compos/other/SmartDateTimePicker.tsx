// erp-frontend\src\compos\other\SmartDateTimePicker.tsx

"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

export interface SmartDateTimePickerProps {
  value?: string; // "yyyy-MM-dd HH:mm" or "yyyy-MM-ddTHH:mm"
  placeholder?: string;
  fromYear?: number;
  toYear?: number;
  gap?: number; // minutes gap
  disabled?: boolean;
  onChange?: (value: string) => void; // emits "yyyy-MM-dd HH:mm"
}

function normalizeValue(v?: string) {
  const raw = (v ?? "").trim();
  if (!raw) return { dateStr: "", timeStr: "" };

  // accept "2025-12-21 10:30" OR "2025-12-21T10:30"
  const parts = raw.includes("T") ? raw.split("T") : raw.split(" ");
  const dateStr = (parts[0] ?? "").trim();
  const timeStr = (parts[1] ?? "").trim().slice(0, 5); // HH:mm
  return { dateStr, timeStr };
}

function buildValue(dateStr: string, timeStr: string) {
  const d = (dateStr ?? "").trim();
  const t = (timeStr ?? "").trim();
  if (!d) return "";
  const safeTime = t && /^\d{2}:\d{2}$/.test(t) ? t : "00:00";
  return `${d} ${safeTime}`;
}

export default function SmartDateTimePicker({
  value,
  placeholder = "Select date & time",
  fromYear = 1900,
  toYear = 2100,
  gap = 15,
  disabled = false,
  onChange,
}: SmartDateTimePickerProps) {
  const [open, setOpen] = useState(false);

  const { dateStr, timeStr } = useMemo(() => normalizeValue(value), [value]);

  const selectedDate = useMemo(() => {
    if (!dateStr) return undefined;
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? undefined : d;
  }, [dateStr]);

  const [hourVal, minVal] = useMemo(() => {
    const [h, m] = (timeStr || "").split(":");
    return [h || "", m || ""];
  }, [timeStr]);

  const hours = useMemo(
    () => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")),
    []
  );

  const minutes = useMemo(() => {
    const list: string[] = [];
    for (let m = 0; m < 60; m += gap) list.push(String(m).padStart(2, "0"));
    return list;
  }, [gap]);

  const display = useMemo(() => {
    if (!selectedDate) return placeholder;
    const d = format(selectedDate, "dd MMM yyyy");
    const t = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "";
    return t ? `${d} • ${t}` : d;
  }, [selectedDate, timeStr, placeholder]);

  const setDate = (d?: Date) => {
    if (!d) {
      onChange?.("");
      return;
    }
    const nextDate = format(d, "yyyy-MM-dd");
    const next = buildValue(nextDate, timeStr || "00:00");
    onChange?.(next);
  };

  const setTime = (h: string, m: string) => {
    const nextTime = `${h}:${m}`;
    // if no date yet, default to today
    const baseDate = selectedDate ? format(selectedDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd");
    const next = buildValue(baseDate, nextTime);
    onChange?.(next);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        if (disabled) return;
        setOpen(v);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          className={cn(
            "w-full justify-between pl-2 h-7",
            "border-0 shadow-none bg-transparent",
            "hover:bg-[hsl(var(--primary))] hover:text-white",
            !value && "text-muted-foreground",
            disabled && "opacity-60 cursor-not-allowed"
          )}
        >
          <span className="truncate">{display}</span>
          <ChevronDown className="h-4 w-4 opacity-70" />
        </Button>
      </PopoverTrigger>

      {!disabled && (
        <PopoverContent
          align="start"
          className={cn(
            "p-3 w-[320px] md:w-[560px]",
            "rounded-none" // keep it flat
          )}
        >
          <div className="flex flex-col md:flex-row gap-3">
            {/* DATE */}
            <div className="shrink-0">
              <Calendar
                mode="single"
                selected={selectedDate}
                captionLayout="dropdown"
                fromYear={fromYear}
                toYear={toYear}
                onSelect={(d) => setDate(d ?? undefined)}
                initialFocus
              />
            </div>

            {/* TIME */}
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground mb-2">
                Time (HH:MM)
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="border border-border rounded-none max-h-60 overflow-y-auto p-2">
                  {hours.map((h) => (
                    <div
                      key={h}
                      onClick={() => setTime(h, minVal || "00")}
                      className={cn(
                        "px-2 py-1 cursor-pointer",
                        "hover:bg-accent hover:text-accent-foreground",
                        "rounded-none",
                        hourVal === h && "bg-accent text-accent-foreground"
                      )}
                    >
                      {h}
                    </div>
                  ))}
                </div>

                <div className="border border-border rounded-none max-h-60 overflow-y-auto p-2">
                  {minutes.map((m) => (
                    <div
                      key={m}
                      onClick={() => setTime(hourVal || "00", m)}
                      className={cn(
                        "px-2 py-1 cursor-pointer",
                        "hover:bg-accent hover:text-accent-foreground",
                        "rounded-none",
                        minVal === m && "bg-accent text-accent-foreground"
                      )}
                    >
                      {m}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <div className="text-muted-foreground">
                  Selected:{" "}
                  <span className="text-foreground">
                    {buildValue(dateStr, `${hourVal || "00"}:${minVal || "00"}`) || "—"}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="h-7 px-2 rounded-none"
                  onClick={() => setOpen(false)}
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
}
