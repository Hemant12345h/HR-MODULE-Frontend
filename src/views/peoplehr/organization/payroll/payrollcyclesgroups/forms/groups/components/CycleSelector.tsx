"use client";

import React from "react";
import { usePayrollCycleGroupStore } from "../store/usePayrollCycleGroupStore";
import { cn } from "@/lib/utils";

// Example cycle list — replace with API when ready
const CYCLES = [
  { id: "2025-01", label: "January 2025" },
  { id: "2025-02", label: "February 2025" },
  { id: "2025-03", label: "March 2025" },
];

export default function CycleSelector() {
  const selectedCycle = usePayrollCycleGroupStore((s) => s.selectedCycle);
  const setSelectedCycle = usePayrollCycleGroupStore((s) => s.setSelectedCycle);

  return (
    <div className="flex items-center gap-2">
      <label className="text-[12px] font-medium">Select Cycle:</label>

      <select
        className={cn(
          "border px-2 py-1 text-[12px] bg-transparent",
          "min-w-[160px] focus:outline-none"
        )}
        value={selectedCycle || ""}
        onChange={(e) => setSelectedCycle(e.target.value)}
      >
        <option value="" disabled>
          Choose cycle...
        </option>

        {CYCLES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>
    </div>
  );
}
