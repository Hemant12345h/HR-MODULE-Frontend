// payrollcycles/groups/utils/calcAdjustment.ts

import type { SalaryAdjustment } from "../types";

/**
 * Returns a human-readable label for each adjustment.
 * Examples:
 *   "₹5000"
 *   "10% Basic"
 *   "2% Gross"
 */
export function formatAdjustmentValue(adj: SalaryAdjustment): string {
  if (adj.type === "fixed") {
    return `₹${adj.value}`;
  }
  if (adj.type === "pct_basic") {
    return `${adj.value}% Basic`;
  }
  if (adj.type === "pct_gross") {
    return `${adj.value}% Gross`;
  }
  return String(adj.value);
}

/**
 * Calculates total FIXED additions only.
 * % based values cannot be calculated here (depends on employee salary)
 * so we skip them.
 */
export function calculateFixedTotal(adjustments: SalaryAdjustment[]): number {
  return adjustments
    .filter((a) => a.type === "fixed")
    .reduce((sum, a) => sum + Number(a.value || 0), 0);
}
