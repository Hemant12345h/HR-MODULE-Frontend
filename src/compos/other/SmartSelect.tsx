// src/compos/other/SmartSelect.tsx
"use client";

import { useMemo, useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import IconButton from "./IconButton";
import { useDropdowns } from "@/compos/DynamicForms/dropdowns/useDropdowns";

export type SmartOption = {
  label: unknown;
  value: string;
  code?: string;
};

export type SmartSelectType = "single" | "multi" | "combo";
export type SmartSelectValue = string | string[];

type DropdownStatus = "active" | "inactive" | "all";
type DropdownMode = "label" | "codeLabel";

export interface SmartSelectProps {
  type: SmartSelectType;
  value?: SmartSelectValue;
  options?: SmartOption[];
  border?: boolean;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onChange?: (value: SmartSelectValue) => void;
  onAdd?: (label: string) => void;

  // optional dynamic dropdown support
  dropdownKey?: string;
  dropdownStatus?: DropdownStatus;
  dropdownMode?: DropdownMode;
}

const toText = (v: unknown) => {
  if (typeof v === "string") return v;
  if (v === null || v === undefined) return "";
  return String(v);
};

export default function SmartSelect({
  type = "single",
  value,
  options = [],
  border = false,
  placeholder = "Select...",
  disabled = false,
  className,
  onChange,
  onAdd,
  dropdownKey,
  dropdownStatus = "active",
  dropdownMode = "label",
}: SmartSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [addedLabel, setAddedLabel] = useState("");

  const isMulti = type === "multi";
  const isCombo = type === "combo";
  const isSingle = type === "single";

  const cleanDropdownKey = String(dropdownKey || "").trim();
  const hasStaticOptions = Array.isArray(options) && options.length > 0;

  const dropdownReqs = useMemo(() => {
    if (hasStaticOptions) return [];
    if (!cleanDropdownKey) return [];
    return [
      {
        key: cleanDropdownKey,
        status: dropdownStatus,
        mode: dropdownMode,
      },
    ];
  }, [hasStaticOptions, cleanDropdownKey, dropdownStatus, dropdownMode]);

  const { byKey } = useDropdowns(dropdownReqs);

  const finalOptions = useMemo<SmartOption[]>(() => {
    if (hasStaticOptions) return options;
    if (!cleanDropdownKey) return [];
    return (byKey[cleanDropdownKey] || []).map((o) => ({
      label: o.label,
      value: o.value,
      code: o.code,
    }));
  }, [hasStaticOptions, options, cleanDropdownKey, byKey]);

  const normalizedOptions = useMemo(
    () =>
      (finalOptions ?? []).map((o) => ({
        ...o,
        _labelText: toText(o.label),
      })),
    [finalOptions]
  );

  const isSelected = (val: string) => {
    if (isSingle || isCombo) return value === val;
    if (isMulti) return Array.isArray(value) && value.includes(val);
    return false;
  };

  const toggleValue = (val: string) => {
    if (disabled) return;

    if (isSingle || isCombo) {
      onChange?.(val);
      setOpen(false);
      return;
    }

    if (isMulti) {
      const prev = Array.isArray(value) ? [...value] : [];
      const exists = prev.includes(val);
      const updated = exists ? prev.filter((v) => v !== val) : [...prev, val];
      onChange?.(updated);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((o) =>
      o._labelText.toLowerCase().includes(q)
    );
  }, [normalizedOptions, search]);

  const selectedArr = Array.isArray(value) ? value : [];
  const visibleValues = filtered.map((o) => o.value);

  const allVisibleSelected =
    isMulti &&
    visibleValues.length > 0 &&
    visibleValues.every((v) => selectedArr.includes(v));

  const toggleAllVisible = () => {
    if (!isMulti || disabled) return;
    if (!visibleValues.length) return;

    if (allVisibleSelected) {
      const updated = selectedArr.filter((v) => !visibleValues.includes(v));
      onChange?.(updated);
    } else {
      const updated = Array.from(new Set([...selectedArr, ...visibleValues]));
      onChange?.(updated);
    }
  };

  const multiDisplayText = useMemo(() => {
    if (!isMulti) return "";
    const count = selectedArr.length;
    if (!count) return "";

    const byValue = new Map(
      normalizedOptions.map((o) => [o.value, o._labelText])
    );

    if (count <= 2) {
      const labels = selectedArr
        .map((v) => byValue.get(v))
        .filter(Boolean) as string[];

      if (labels.length === count) return labels.join(", ");
    }

    return `${count} selected`;
  }, [isMulti, selectedArr, normalizedOptions]);

  const displayText = (() => {
    if (isSingle || isCombo) {
      const found = normalizedOptions.find((o) => o.value === value);
      if (found) return found._labelText;

      if (isCombo && typeof value === "string" && value.trim() !== "") {
        return addedLabel || value;
      }

      return placeholder;
    }

    if (isMulti) return multiDisplayText || placeholder;
    return placeholder;
  })();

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
            "w-full h-full flex items-center justify-between text-xs",
            "bg-transparent px-1 py-1",
            border
              ? "border px-2 bg-[hsl(var(--card))] rounded-none"
              : "border-0",
            "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
            disabled && "opacity-60 cursor-not-allowed",
            className
          )}
        >
          <span className="truncate text-left">{displayText}</span>
          <ChevronsUpDown size={16} className="shrink-0" />
        </Button>
      </PopoverTrigger>

      {!disabled && (
        <PopoverContent
          align="start"
          side="bottom"
          className="p-0 text-xs w-[var(--radix-popover-trigger-width)] max-w-[var(--radix-popover-trigger-width)]"
        >
          <Command shouldFilter={false}>
            <div className="relative flex items-center gap-1">
              {isMulti && (
                <IconButton
                  title={allVisibleSelected ? "Deselect all" : "Select all"}
                  onClick={toggleAllVisible}
                  className="ml-2"
                >
                  {allVisibleSelected ? <X size={16} /> : <Check size={16} />}
                </IconButton>
              )}

              <CommandInput
                placeholder="Search..."
                value={search}
                onValueChange={setSearch}
                className={cn("pr-8", isMulti ? "flex-1" : "")}
              />

              {search.trim() !== "" && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              )}
            </div>

            <CommandList>
              {isCombo && search.trim() !== "" && !filtered.length && (
                <CommandGroup>
                  <CommandItem
                    value={search}
                    className="smart-item hover:bg-[hsl(var(--primary))]"
                    onSelect={() => {
                      if (disabled) return;
                      setAddedLabel(search);
                      onAdd?.(search);
                      onChange?.(search);
                      setOpen(false);
                    }}
                  >
                    ➕ Add “{search}”
                  </CommandItem>
                </CommandGroup>
              )}

              {filtered.length === 0 && (
                <div className="p-3 text-xs text-muted-foreground">
                  No results found.
                </div>
              )}

              <CommandGroup>
                {filtered.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    value={opt.value}
                    className="smart-item text-xs hover:bg-[hsl(var(--primary))]"
                    onSelect={() => toggleValue(opt.value)}
                  >
                    {isMulti ? (
                      <Checkbox checked={isSelected(opt.value)} className="mr-2" />
                    ) : (
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          isSelected(opt.value) ? "opacity-100" : "opacity-0"
                        )}
                      />
                    )}
                    {opt._labelText}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      )}
    </Popover>
  );
}