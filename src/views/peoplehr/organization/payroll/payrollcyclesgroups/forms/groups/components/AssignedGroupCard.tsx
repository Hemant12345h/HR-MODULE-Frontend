"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { X, Plus, Pencil, Trash2 } from "lucide-react";

import { usePayrollCycleGroupStore } from "../store/usePayrollCycleGroupStore";
import type { PayrollGroup, SalaryAdjustment } from "../types";

import {
  formatAdjustmentValue,
  calculateFixedTotal,
} from "../utils/calcAdjustment";

export default function AssignedGroupCard({
  group,
}: {
  group: PayrollGroup;
}) {
  const removeGroup = usePayrollCycleGroupStore((s) => s.removeGroup);
  const adjustments = usePayrollCycleGroupStore((s) => s.adjustments[group.id] || []);

  const openAddPanel = usePayrollCycleGroupStore((s) => s.openAddPanel);
  const openEditPanel = usePayrollCycleGroupStore((s) => s.openEditPanel);
  const removeAdjustment = usePayrollCycleGroupStore((s) => s.removeAdjustment);

  const fixedTotal = calculateFixedTotal(adjustments);

  return (
    <div
      className={cn(
        "border bg-[hsl(var(--card))] p-3 flex flex-col gap-3",
        "hover:border-[hsl(var(--primary))] transition-colors"
      )}
    >
      {/* HEADER */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold">{group.name}</p>
          {group.shortName && (
            <p className="text-[10px] text-muted-foreground">{group.shortName}</p>
          )}
        </div>

        {/* Remove Group Button */}
        <button
          onClick={() => removeGroup(group.id)}
          className="p-1 border text-[10px] btn-pressable"
          title="Remove group from cycle"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* ADD COMPONENT BUTTON */}
      <button
        onClick={() => openAddPanel(group.id)}
        className="w-full py-1 border btn-pressable text-[11px] flex items-center justify-center gap-1"
      >
        <Plus className="w-3 h-3" />
        Add Component
      </button>

      {/* ADJUSTMENT PILLS */}
      <div className="flex flex-col gap-2">
        {adjustments.map((adj: SalaryAdjustment) => (
          <div
            key={adj.id}
            className="border px-2 py-1 flex items-center justify-between text-[11px]"
          >
            <span>
              <span className="font-medium">{adj.name}</span>{" "}
              • {formatAdjustmentValue(adj)}
            </span>

            <div className="flex items-center gap-1">
              {/* Edit */}
              <button
                className="p-1 border btn-pressable"
                onClick={() => openEditPanel(group.id, adj.id)}
                title="Edit"
              >
                <Pencil className="w-3 h-3" />
              </button>

              {/* Delete */}
              <button
                className="p-1 border btn-pressable"
                onClick={() => removeAdjustment(group.id, adj.id)}
                title="Delete"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}

        {adjustments.length === 0 && (
          <p className="text-[10px] text-muted-foreground">
            No components added yet.
          </p>
        )}
      </div>

      {/* TOTAL */}
      {fixedTotal > 0 && (
        <div className="border-t pt-2 text-[11px] font-medium">
          Total Fixed Additions: ₹{fixedTotal}
        </div>
      )}
    </div>
  );
}
