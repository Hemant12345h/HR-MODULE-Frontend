// src/compos/other/SmartTimePicker.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SmartTimePickerProps {
  value?: string;
  gap?: number;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function currentLocalTime() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export default function SmartTimePicker({
  value,
  gap = 15,
  placeholder = "Select time",
  disabled = false,
  onChange,
}: SmartTimePickerProps) {
  const [open, setOpen] = useState(false);
  const [tempTime, setTempTime] = useState<string>(() => value || currentLocalTime());

  useEffect(() => {
    if (disabled) return;
    if (value) {
      setTempTime(value);
      return;
    }

    const now = currentLocalTime();
    setTempTime(now);
    onChange?.(now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (value) setTempTime(value);
  }, [value]);

  const hours = useMemo(
    () => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")),
    [],
  );

  const minutes = useMemo(() => {
    const list: string[] = [];
    for (let m = 0; m < 60; m += gap) {
      list.push(String(m).padStart(2, "0"));
    }
    return list;
  }, [gap]);

  const activeValue = value || tempTime || currentLocalTime();
  const [hourVal, minVal] = activeValue.split(":");

  const updateTemp = (h: string, m: string) => {
    if (disabled) return;
    setTempTime(`${h}:${m}`);
  };

  const applyTime = () => {
    if (disabled) return;
    const final = tempTime || currentLocalTime();
    onChange?.(final);
    setOpen(false);
  };

  const setNow = () => {
    const now = currentLocalTime();
    setTempTime(now);
    onChange?.(now);
    setOpen(false);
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
          "flex items-center justify-between bg-background border-none hover:bg-primary hover:text-white",
          disabled && "opacity-60 cursor-not-allowed",
        )}
      >
        <span>{activeValue || placeholder}</span>
        <ChevronsUpDown size={16} />
      </PopoverTrigger>

      {!disabled && (
        <PopoverContent className="p-3 w-[260px]">
          <div className="flex gap-3">
            <div className="flex-1 max-h-60 overflow-y-auto border rounded-md p-2">
              {hours.map((h) => (
                <div
                  key={h}
                  className={cn(
                    "px-2 py-1 cursor-pointer rounded-md text-sm",
                    "hover:bg-accent hover:text-accent-foreground",
                    hourVal === h && "bg-accent text-accent-foreground",
                  )}
                  onClick={() => updateTemp(h, minVal || "00")}
                >
                  {h}
                </div>
              ))}
            </div>

            <div className="flex-1 max-h-60 overflow-y-auto border rounded-md p-2">
              {minutes.map((m) => (
                <div
                  key={m}
                  className={cn(
                    "px-2 py-1 cursor-pointer rounded-md text-sm",
                    "hover:bg-accent hover:text-accent-foreground",
                    minVal === m && "bg-accent text-accent-foreground",
                  )}
                  onClick={() => updateTemp(hourVal || "00", m)}
                >
                  {m}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between gap-2 mt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-none h-8 text-xs"
              onClick={setNow}
            >
              Now
            </Button>

            <Button
              type="button"
              size="sm"
              className="rounded-none h-8 text-xs"
              onClick={applyTime}
            >
              Select
            </Button>
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
}