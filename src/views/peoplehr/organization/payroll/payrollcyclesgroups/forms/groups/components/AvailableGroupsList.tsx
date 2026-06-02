"use client";

import React from "react";
import { usePayrollCycleGroupStore } from "../store/usePayrollCycleGroupStore";
import type { PayrollGroup } from "../types";
import { cn } from "@/lib/utils";

export default function AvailableGroupsList() {
  const allGroups = usePayrollCycleGroupStore((s) => s.allGroups);
  const assignedGroups = usePayrollCycleGroupStore((s) => s.assignedGroups);
  const assignGroup = usePayrollCycleGroupStore((s) => s.assignGroup);

  const available = allGroups.filter(
    (g: PayrollGroup) => !assignedGroups.includes(g.id)
  );

  return (
    <div className="flex flex-col h-full border-r bg-[hsl(var(--card))] p-3 gap-2 min-w-[220px]">
      <h2 className="text-xs font-semibold text-muted-foreground mb-1">
        Available Groups
      </h2>

      {available.length === 0 && (
        <div className="text-[11px] text-muted-foreground p-2 border">
          No groups available.
        </div>
      )}

      <div className="flex flex-col gap-2 overflow-y-auto">
        {available.map((group) => (
          <div
            key={group.id}
            className={cn(
              "border p-2 cursor-pointer select-none flex justify-between items-center",
              "hover:border-[hsl(var(--primary))] transition-colors"
            )}
          >
            <div>
              <p className="text-xs font-semibold">{group.name}</p>
              {group.shortName && (
                <p className="text-[10px] text-muted-foreground">{group.shortName}</p>
              )}
            </div>

            {/* Assign Button */}
            <button
              onClick={() => assignGroup(group.id)}
              className="px-2 py-1 text-[11px] border btn-pressable hover:text-[hsl(var(--primary))]"
            >
              Assign →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
