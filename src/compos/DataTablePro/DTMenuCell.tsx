"use client";

import React from "react";
import { RowData } from "./types";
import { TABLE_ACTION_ICONS } from "@/config/icons";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

import { MoreVertical } from "lucide-react";

interface DTMenuCellProps {
  row: RowData;
  actions: string[];
  setSelectedRowId: (id: string | number | null) => void;
  onRowAction?: (action: string, row: RowData) => void;
}

export default function DTMenuCell({
  row,
  actions,
  setSelectedRowId,
  onRowAction,
}: DTMenuCellProps) {
  const mask = String(row.btn_mask ?? "").padEnd(actions.length, "0");

  return (
    <div
      className="flex items-center justify-center px-1"
      style={{ width: 20, minWidth: 20, maxWidth: 20 }}
      onClick={(e) => e.stopPropagation()}        // 🔒 PREVENT ROW CLICK
      onDoubleClick={(e) => e.stopPropagation()} // 🔒 PREVENT ROW DBLCLICK
    >
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"                          // 🔥 FIXED
            className="h-4 w-4 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}   // no row select
          >
            <MoreVertical size={12} />
          </button>
        </PopoverTrigger>

        <PopoverContent
          className="flex flex-row gap-2 p-2 w-auto"
          align="start"
          onClick={(e) => e.stopPropagation()}     // prevent closing row click
        >
          {actions.map((btn, idx) => {
            if (mask[idx] !== "1") return null;

            const key = btn.toLowerCase();
            const Icon = TABLE_ACTION_ICONS[key];
            if (!Icon) return null;

            return (
              <button
                key={idx}
                type="button"                       // 🔥 SUPER IMPORTANT FIX
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  setSelectedRowId(row.id ?? null);
                  onRowAction?.(btn, row);
                }}
                className="
                  group
                  p-2 rounded-md 
                  hover:bg-accent 
                  transition
                  flex items-center justify-center
                "
              >
                <Icon
                  size={18}
                  className="
                    text-muted-foreground
                    stroke-muted-foreground

                    group-hover:text-white
                    group-hover:stroke-white

                    transition
                  "
                />
              </button>
            );
          })}
        </PopoverContent>
      </Popover>
    </div>
  );
}
