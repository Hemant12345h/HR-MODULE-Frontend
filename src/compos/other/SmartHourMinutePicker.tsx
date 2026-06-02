// src/compos/other/SmartHourMinutePicker.tsx

"use client";

import { useMemo, useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface SmartHourMinutePickerProps {
  value?: string; // "HH:MM"
  minuteGap?: number; // default 15
  maxHours?: number; // default 25
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

function normalizeHHMM(value?: string, maxHours = 25) {
  const s = String(value || "").trim();
  if (!/^\d{1,2}:\d{2}$/.test(s)) return "";

  const [h, m] = s.split(":");
  const hh = Number(h);
  const mm = Number(m);

  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return "";
  if (hh < 0 || hh > maxHours) return "";
  if (mm < 0 || mm > 59) return "";

  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export default function SmartHourMinutePicker({
  value,
  minuteGap = 15,
  maxHours = 25,
  placeholder = "Select duration",
  disabled = false,
  onChange,
}: SmartHourMinutePickerProps) {
  const [open, setOpen] = useState(false);

  const safeValue = normalizeHHMM(value, maxHours);
  const [hourVal, minVal] = safeValue ? safeValue.split(":") : ["", ""];

  const [draftHour, setDraftHour] = useState<string>(hourVal || "00");
  const [draftMinute, setDraftMinute] = useState<string>(minVal || "00");

  const hours = useMemo(() => {
    return Array.from({ length: maxHours + 1 }, (_, i) =>
      String(i).padStart(2, "0"),
    );
  }, [maxHours]);

  const minutes = useMemo(() => {
    const gap = Math.max(1, minuteGap);
    const list: string[] = [];
    for (let m = 0; m < 60; m += gap) {
      list.push(String(m).padStart(2, "0"));
    }
    if (!list.includes("00")) list.unshift("00");
    return list;
  }, [minuteGap]);

  const display = safeValue || placeholder;

  const handleOpenChange = (v: boolean) => {
    if (disabled) return;
    if (v) {
      setDraftHour(hourVal || "00");
      setDraftMinute(minVal || "00");
    }
    setOpen(v);
  };

  const applySelection = () => {
    if (disabled) return;
    onChange?.(`${draftHour}:${draftMinute}`);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        disabled={disabled}
        className={cn(
          "w-full rounded-none px-3 py-2 text-left border",
          "flex items-center justify-between bg-background text-sm",
          disabled && "opacity-60 cursor-not-allowed",
        )}
      >
        <span className={cn(!safeValue && "text-muted-foreground")}>
          {display}
        </span>
        <ChevronsUpDown size={16} />
      </PopoverTrigger>

      {!disabled && (
        <PopoverContent className="p-3 w-[280px] rounded-none">
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium mb-2 text-muted-foreground">
                  Hours
                </div>
                <div className="max-h-60 overflow-y-auto border rounded-none p-2">
                  {hours.map((h) => (
                    <div
                      key={h}
                      className={cn(
                        "px-2 py-1 cursor-pointer rounded-none text-sm",
                        "hover:bg-accent hover:text-accent-foreground",
                        draftHour === h && "bg-accent text-accent-foreground",
                      )}
                      onClick={() => setDraftHour(h)}
                    >
                      {h}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium mb-2 text-muted-foreground">
                  Minutes
                </div>
                <div className="max-h-60 overflow-y-auto border rounded-none p-2">
                  {minutes.map((m) => (
                    <div
                      key={m}
                      className={cn(
                        "px-2 py-1 cursor-pointer rounded-none text-sm",
                        "hover:bg-accent hover:text-accent-foreground",
                        draftMinute === m && "bg-accent text-accent-foreground",
                      )}
                      onClick={() => setDraftMinute(m)}
                    >
                      {m}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                className="rounded-none h-8 text-xs"
                onClick={applySelection}
              >
                Select
              </Button>
            </div>
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
}