// src\views\peoplehr\organization\structure\departments\api.ts

import { http, unwrap } from "@/api/http";

/* ---------------- RAW BACKEND TYPE ---------------- */
/* (DO NOT enforce strict UI rules here) */

export type Department = {
  department_id: number;
  department_uuid: string;

  tenant_id: string;
  company_id?: number | null;
  bu_uuid?: string | null;

  department_code: string;
  department_name: string;
  short_name: string;

  cost_center_id?: number | null;
  hod_employee_id?: number | null;

  department_email?: string | null;
  department_phone?: string | null;
  department_description?: string | null;

  status: string;

  sort_order?: number;
  is_deleted?: boolean;
};

import type { DepartmentRow } from "./types";

/* ---------------- CREATE / UPDATE ---------------- */

// export function normalizeDepartment(d: Department): DepartmentRow {
//   return {
//     department_id: d.department_id,
//     department_uuid: d.department_uuid,

//     department_code: d.department_code,
//     department_name: d.department_name,
//     short_name: d.short_name,

//     status: (d.status as "active" | "inactive") ?? "active",
//   };
// }
export function normalizeDepartment(
  d: Department
): DepartmentRow {
  return {
    department_id: d.department_id,
    department_uuid: d.department_uuid,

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
}
export type DepartmentCreatePayload = {
  department_code: string;
  department_name: string;
  short_name: string;

  bu_uuid?: string;
  cost_center_id?: number;
  hod_employee_id?: number;

  department_email?: string;
  department_phone?: string;
  department_description?: string;

  status?: "active" | "inactive";
};

export type DepartmentUpdatePayload =
  Partial<DepartmentCreatePayload>;

/* ---------------- API ---------------- */

export const DepartmentAPI = {
  list: async (): Promise<Department[]> => {
    const res = await http.get("/peoplehr/departments");
    return unwrap<Department[]>(res);
  },

  create: async (
    payload: DepartmentCreatePayload
  ): Promise<void> => {
    const res = await http.post("/peoplehr/departments", payload);
    return unwrap<void>(res);
  },

  update: async (
    id: number,
    payload: DepartmentUpdatePayload
  ): Promise<void> => {
    const res = await http.put(`/peoplehr/departments/${id}`, payload);
    return unwrap<void>(res);
  },

  remove: async (id: number): Promise<void> => {
    const res = await http.delete(`/peoplehr/departments/${id}`);
    return unwrap<void>(res);
  },
};