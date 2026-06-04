// src/views/peoplehr/organization/structure/departments/types.ts

import type { Department } from "./api";

/* ---------------- ACTION TYPE ---------------- */

export type DepartmentAction = "new" | "edit" | "view";

/* ---------------- STATUS ---------------- */

export type DepartmentStatus = "active" | "inactive";

/* ---------------- UI SAFE TYPE ---------------- */

export type DepartmentRow = {
  department_id: number;
  department_uuid?: string;

  bu_uuid?: string | null;

  department_code: string;
  department_name: string;
  short_name: string;

  status?: DepartmentStatus;

  cost_center_id?: number | null;
  hod_employee_id?: number | null;

  department_email?: string | null;
  department_phone?: string | null;
  department_description?: string | null;
};

/* ---------------- NORMALIZER ---------------- */

export const normalizeDepartment = (
  d: Department
): DepartmentRow => {
  return {
    department_id: d.department_id,
    department_uuid: d.department_uuid,

    bu_uuid: d.bu_uuid,

    department_code: d.department_code,
    department_name: d.department_name,
    short_name: d.short_name,

    status:
      d.status === "active" || d.status === "inactive"
        ? d.status
        : undefined,

    cost_center_id: d.cost_center_id,
    hod_employee_id: d.hod_employee_id,

    department_email: d.department_email,
    department_phone: d.department_phone,
    department_description: d.department_description,
  };
};