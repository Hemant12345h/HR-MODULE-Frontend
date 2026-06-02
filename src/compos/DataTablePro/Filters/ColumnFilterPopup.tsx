"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeSlideDown } from "../utils/animation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ColumnFilterPopupProps {
  colKey: string;
  label: string;

  value: string;
  onChange: (newVal: string) => void;
  onApply: (newVal: string) => void;
  onClear: () => void;

  onSortAsc: () => void;
  onSortDesc: () => void;
}

export default function ColumnFilterPopup({
  colKey,
  label,

  value,
  onChange,
  onApply,
  onClear,

  onSortAsc,
  onSortDesc,
}: ColumnFilterPopupProps) {
  return (
    <motion.div
      variants={fadeSlideDown}
      initial="hidden"
      animate="visible"
      exit="hidden"
      className="
        absolute right-0 top-full mt-2 w-56 z-50 
        rounded-lg shadow-lg p-3
        bg-[hsl(var(--card))]
        border border-[hsl(var(--border))]
        text-[hsl(var(--foreground))]
      "
    >
      {/* SEARCH INPUT */}
      <div className="flex items-center gap-2 mb-3">
        <Input
          placeholder={`Search ${label}`}
          className="w-full text-sm"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              onApply(value);
            }
          }}
        />

        <Button
          variant="outline"
          size="icon"
          className="shrink-0"
          onClick={() => {
            onClear();
          }}
        >
          ✕
        </Button>
      </div>

      {/* SORT BUTTONS */}
      <div className="flex justify-between text-xs gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={onSortAsc}
        >
          A → Z
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={onSortDesc}
        >
          Z → A
        </Button>
      </div>
    </motion.div>
  );
}
