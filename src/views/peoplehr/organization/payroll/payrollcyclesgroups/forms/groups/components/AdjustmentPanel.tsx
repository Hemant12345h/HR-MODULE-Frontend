"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

import { usePayrollCycleGroupStore } from "../store/usePayrollCycleGroupStore";
import type { SalaryAdjustment } from "../types";

export default function AdjustmentPanel() {
  // ✅ each selector only returns a field from state, no new objects/arrays
  const panel = usePayrollCycleGroupStore((s) => s.panel);
  const addAdjustment = usePayrollCycleGroupStore((s) => s.addAdjustment);
  const updateAdjustment = usePayrollCycleGroupStore(
    (s) => s.updateAdjustment
  );
  const closePanel = usePayrollCycleGroupStore((s) => s.closePanel);
  const adjustmentsMap = usePayrollCycleGroupStore((s) => s.adjustments);

  // derive current group adjustments OUTSIDE selector (safe)
  const adjustmentsForPanelGroup: SalaryAdjustment[] =
    panel.groupId && adjustmentsMap[panel.groupId]
      ? adjustmentsMap[panel.groupId]!
      : [];

  // local form state
  const [name, setName] = useState("");
  const [type, setType] = useState<"fixed" | "pct_basic" | "pct_gross">(
    "fixed"
  );
  const [value, setValue] = useState<number>(0);

  // load existing when editing
  useEffect(() => {
    if (
      panel.open &&
      panel.mode === "edit" &&
      panel.groupId &&
      panel.adjustmentId
    ) {
      const existing = adjustmentsForPanelGroup.find(
        (a) => a.id === panel.adjustmentId
      );
      if (existing) {
        setName(existing.name);
        setType(existing.type);
        setValue(existing.value);
        return;
      }
    }

    if (panel.open && panel.mode === "add") {
      setName("");
      setType("fixed");
      setValue(0);
    }
  }, [
    panel.open,
    panel.mode,
    panel.groupId,
    panel.adjustmentId,
    adjustmentsForPanelGroup,
  ]);

  const handleSave = () => {
    if (!panel.groupId) return;

    if (panel.mode === "add") {
      addAdjustment(panel.groupId, {
        name,
        type,
        value,
      });
    } else if (panel.mode === "edit" && panel.adjustmentId) {
      updateAdjustment(panel.groupId, panel.adjustmentId, {
        name,
        type,
        value,
      });
    }

    closePanel();
  };

  return (
    <AnimatePresence>
      {panel.open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: "0%" }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.25 }}
          className="
            fixed top-0 right-0 h-full w-[250px]
            border-l bg-[hsl(var(--card))]
            shadow-none z-50 flex flex-col
          "
        >
          {/* HEADER */}
          <div className="border-b p-2 flex items-center justify-between">
            <p className="text-sm font-semibold">
              {panel.mode === "add" ? "Add Component" : "Edit Component"}
            </p>

            <button
              className="border p-1 text-[10px] btn-pressable"
              onClick={closePanel}
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* BODY */}
          <div className="flex-1 overflow-auto p-3 flex flex-col gap-3">
            {/* Component Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium">Component Name</label>
              <input
                className="border px-2 py-1 text-[12px] bg-transparent"
                placeholder="Bonus, Allowance, etc."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Type */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium">Type</label>
              <select
                className="border px-2 py-1 text-[12px] bg-transparent"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "fixed" | "pct_basic" | "pct_gross")
                }
              >
                <option value="fixed">Fixed Amount</option>
                <option value="pct_basic">% of Basic</option>
                <option value="pct_gross">% of Gross</option>
              </select>
            </div>

            {/* Value */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium">
                {type === "fixed" ? "Amount (₹)" : "Percentage (%)"}
              </label>
              <input
                type="number"
                className="border px-2 py-1 text-[12px] bg-transparent"
                value={Number.isNaN(value) ? "" : value}
                onChange={(e) => setValue(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          {/* FOOTER */}
          <div className="border-t p-2 flex justify-end gap-2">
            <button
              className="border px-3 py-1 text-[11px] btn-pressable"
              onClick={closePanel}
            >
              Cancel
            </button>

            <button
              className="border px-3 py-1 text-[11px] btn-pressable bg-[hsl(var(--primary))] text-white"
              onClick={handleSave}
            >
              Save
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
