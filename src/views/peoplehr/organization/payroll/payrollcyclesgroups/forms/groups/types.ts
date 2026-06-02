// payrollcycles/groups/types.ts

export type SalaryComponentType =
  | "fixed"
  | "pct_basic"
  | "pct_gross";

export interface SalaryAdjustment {
  id: string;                    // uuid
  name: string;                  // Bonus, Festival Allowance, etc.
  type: SalaryComponentType;     // fixed | pct_basic | pct_gross
  value: number;                 // 5000 | 10 | 2
}

export interface PayrollGroup {
  id: string;
  name: string;
  shortName?: string;
  status?: "active" | "inactive";
}

export interface PayrollCycle {
  id: string;
  name: string; // e.g., JAN-2025
  startDate: string;
  endDate: string;
  status: "open" | "locked";
}

export interface GroupWithAdjustments {
  groupId: string;
  adjustments: SalaryAdjustment[];
}
