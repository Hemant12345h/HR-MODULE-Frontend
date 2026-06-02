"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export type SmartTagOption = { label: string; value: string };

export interface SmartTagsProps {
  value?: string[];
  options?: SmartTagOption[];
  placeholder?: string;
  disabled?: boolean;
  max?: number;

  // emits final tags array
  onChange?: (tags: string[]) => void;

  // optional hooks
  onAddTag?: (tag: string) => void;
  onRemoveTag?: (tag: string) => void;
}

function norm(s: string) {
  return s.trim().replace(/\s+/g, " ");
}

export default function SmartTags({
  value,
  options = [],
  placeholder = "Type and press Enter",
  disabled = false,
  max,
  onChange,
  onAddTag,
  onRemoveTag,
}: SmartTagsProps) {
  const tags: string[] = Array.isArray(value) ? value : [];
  const [draft, setDraft] = useState("");

  const selectedSet = useMemo(
    () => new Set(tags.map((t) => norm(String(t)).toLowerCase())),
    [tags]
  );

  const canAddMore = max == null ? true : tags.length < max;

  const commit = (raw: string) => {
    if (disabled) return;

    const tag = norm(raw);
    if (!tag) return;
    if (!canAddMore) return;

    const key = tag.toLowerCase();
    if (selectedSet.has(key)) return;

    const next = [...tags, tag];
    onChange?.(next);
    onAddTag?.(tag);
    setDraft("");
  };

  const removeAt = (idx: number) => {
    if (disabled) return;
    const removed = tags[idx];
    const next = tags.filter((_, i) => i !== idx);
    onChange?.(next);
    onRemoveTag?.(removed);
  };

  const filteredOptions = useMemo(() => {
    const q = draft.trim().toLowerCase();
    const opts = Array.isArray(options) ? options : [];

    const notSelected = (optVal: string) =>
      !selectedSet.has(norm(optVal).toLowerCase());

    if (!q) {
      return opts
        .filter((o) => notSelected(String(o.value ?? o.label)))
        .slice(0, 8);
    }

    return opts
      .filter((o) => {
        const lbl = String(o.label ?? o.value ?? "");
        const val = String(o.value ?? o.label ?? "");
        if (!notSelected(val)) return false;
        return lbl.toLowerCase().includes(q) || val.toLowerCase().includes(q);
      })
      .slice(0, 8);
  }, [draft, options, selectedSet]);

  const showSuggest = !disabled && options.length > 0;

  return (
    <div className={cn("w-full flex flex-col gap-2", disabled && "opacity-60")}>
      {/* selected tags */}
      <div className="flex flex-wrap gap-2">
        {tags.map((t, idx) => (
          <div
            key={`${t}-${idx}`}
            className="inline-flex items-center gap-1 border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-2 py-1 text-xs rounded-none"
          >
            <span className="truncate max-w-[240px]">{t}</span>

            {!disabled && (
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground"
                onClick={() => removeAt(idx)}
                aria-label="Remove tag"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* input + suggestions */}
      <Popover open={showSuggest && !!draft.trim()} onOpenChange={() => {}}>
        <PopoverTrigger asChild>
          <input
            value={draft}
            disabled={disabled}
            placeholder={placeholder}
            className={cn(
              "w-full bg-transparent text-sm outline-none border border-[hsl(var(--border))] px-2 py-1 rounded-none",
              disabled && "cursor-not-allowed"
            )}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (disabled) return;

              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                commit(draft);
                return;
              }

              if (e.key === "Backspace" && draft.length === 0 && tags.length) {
                e.preventDefault();
                removeAt(tags.length - 1);
              }
            }}
          />
        </PopoverTrigger>

        {showSuggest && !!draft.trim() && (
          <PopoverContent className="p-0 w-[320px] rounded-none" align="start">
            <Command>
              <CommandList>
                {/* quick add */}
                <CommandGroup>
                  <CommandItem
                    value={`add-${draft}`}
                    onSelect={() => commit(draft)}
                    className="cursor-pointer"
                  >
                    ➕ Add “{norm(draft)}”
                  </CommandItem>
                </CommandGroup>

                <CommandEmpty>No matches.</CommandEmpty>

                {!!filteredOptions.length && (
                  <CommandGroup>
                    {filteredOptions.map((opt) => {
                      const val = String(opt.value ?? opt.label ?? "");
                      const lbl = String(opt.label ?? opt.value ?? "");
                      return (
                        <CommandItem
                          key={val}
                          value={lbl}
                          onSelect={() => commit(val)}
                          className="cursor-pointer"
                        >
                          {lbl}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        )}
      </Popover>

      {max != null && (
        <div className="text-[10px] text-muted-foreground text-right">
          {tags.length}/{max}
        </div>
      )}
    </div>
  );
}
