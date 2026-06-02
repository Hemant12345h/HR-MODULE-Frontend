// erp-frontend/src/views/org/org-structure/costcenters/costcenters.types.ts
"use client";

export type CostCenterStatus = "active" | "on-hold" | "inactive";

export type CostCenter = {
  ccUuid: string;

  costCenterCode: string;
  costCenterName: string;

  costCenterType: string;   // opex/capex/revenue/internal/other
  costGroup: string;        // admin/operations/finance/production/other
  linkedDepartment: string; // hr/finance/operations/it/other

  currency: string;
  annualBudget?: number | null;

  validFrom?: string | null; // YYYY-MM-DD
  validTo?: string | null;   // YYYY-MM-DD

  status: CostCenterStatus;
  remarks?: string | null;
};

export type AssignmentTargetType = "bu" | "branch" | "location" | "unit";

export type CostCenterAssignment = {
  ccaUuid: string;
  ccUuid: string;

  targetType: AssignmentTargetType;
  targetUuid: string;

  allocationPercent: number;
  isPrimary: boolean;

  effectiveFrom?: string | null; // YYYY-MM-DD
  effectiveTo?: string | null;   // YYYY-MM-DD

  status: CostCenterStatus;
  notes?: string | null;
};

export type ApiErrorPayload =
  | {
      error?: { code?: string; message?: string };
      code?: string;
      message?: string;
    }
  | any;

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}
