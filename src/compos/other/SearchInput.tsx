// src\compos\other\SearchInput.tsx

"use client";

import React from "react";
import { X, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import IconButton from "@/compos/other/IconButton";

type SearchInputProps = {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;

  manual?: boolean; // default false
  onSearch?: (val: string) => void;
  disabled?: boolean;
};

export default function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  className,
  manual = false,
  disabled = false,
  onSearch,
}: SearchInputProps) {
  const canSearch = value.trim().length > 0;

  return (
    <div
      className={cn(
        "flex items-center gap-2 w-[180px] h-7 border bg-[hsl(var(--background))] py-1 transition-all duration-200",
        "focus-within:border-[hsl(var(--primary))] focus-within:ring-1 focus-within:ring-[hsl(var(--primary)/0.2)]",
        className
      )}
    >
      {!manual && <Search className="pl-1 -mr-1 w-4 h-4 text-muted-foreground shrink-0" />}

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled = {disabled}
        className="flex-1 pl-1 pr-2 min-w-0 bg-transparent h-full outline-none text-[12px] placeholder:text-muted-foreground/60"
        onKeyDown={(e) => {
          if (!manual) return;
          if (e.key === "Enter" && canSearch) onSearch?.(value);
        }}
      />

      {/* Right side pinned to end: clear then search */}
      <div className="ml-auto flex items-center gap-1 shrink-0">
        {/* clear (fixed slot) */}
        <div className="w-4 h-4 flex items-center justify-center shrink-0">
          <AnimatePresence>
            {value && (
              <motion.button
                key="clear-button"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.1, ease: "easeOut" }}
                type="button"
                onClick={() => onChange("")}
                className="text-muted-foreground hover:text-foreground active:scale-90 transition-colors"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* search at absolute end */}
        {manual && (
          <motion.div whileTap={canSearch ? { scale: 0.92 } : undefined}>
            <div className="mt-0.5">
            <IconButton
              title="Search"
              disabled={!canSearch}
              onClick={() => onSearch?.(value)}
            >
              <Search className="w-4 h-4" />
            </IconButton>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
