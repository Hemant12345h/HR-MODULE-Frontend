"use client";

import type { DynamicField } from "@/compos/DynamicForms/inputs/types";
import type { BusinessUnitView } from "./org.types";

export function buildBusinessUnitFields(
  form: Partial<BusinessUnitView> & { logo_doc_url?: any },
  parentOptions: { label: string; value: string }[],
  ctx?: { loadingUnits?: boolean },
): DynamicField[] {
  const loadingUnits = !!ctx?.loadingUnits;

  return [
    {
      name: "logo_doc_url",
      label: "Business Unit Logo",
      type: "image",
      col: 12,
      max: 1,
      value: (form.logo_doc_url ?? null) as any,
    },

    { name: "unit_code", label: "Unit Code", type: "text", col: 3, value: form.unit_code ?? "" },
    { name: "unit_name", label: "Unit Name", type: "text", col: 5, value: form.unit_name ?? "" },
    { name: "unit_short_name", label: "Short Name", type: "text", col: 4, value: form.unit_short_name ?? "" },

    { name: "internal_ref", label: "Internal Reference", type: "text", col: 3, value: form.internal_ref ?? "" },
    {
      name: "parent_bu_uuid",
      label: loadingUnits ? "Parent Unit (loading...)" : "Parent Unit",
      type: "combo",
      col: 3,
      value: ((form.parent_bu_uuid ?? "") as any) || "",
      options: [{ label: "— None —", value: "" }, ...parentOptions],
    },

    { name: "business_line", label: "Line of Business", type: "text", col: 3, value: form.business_line ?? "" },
    { name: "region", label: "Region", type: "text", col: 3, value: form.region ?? "" },

    { name: "country", label: "Country (Ops)", type: "text", col: 3, value: form.country ?? "" },
    { name: "timezone", label: "Time Zone", type: "text", col: 3, value: form.timezone ?? "" },
    { name: "currency", label: "Currency", type: "text", col: 3, value: form.currency ?? "" },
    { name: "go_live_date", label: "Go-Live Date", type: "date", col: 3, value: form.go_live_date ?? "" },

    { name: "official_email", label: "Official Email", type: "email", col: 6, value: form.official_email ?? "" },
    { name: "official_phone", label: "Official Phone", type: "text", col: 6, value: form.official_phone ?? "" },

    { name: "unit_head", label: "Unit Head", type: "text", col: 4, value: form.unit_head ?? "" },
    { name: "unit_head_email", label: "Head Email", type: "email", col: 4, value: form.unit_head_email ?? "" },
    { name: "unit_head_phone", label: "Head Phone", type: "text", col: 4, value: form.unit_head_phone ?? "" },

    { name: "address1", label: "Address Line 1", type: "text", col: 6, value: form.address1 ?? "" },
    { name: "address2", label: "Address Line 2", type: "text", col: 6, value: form.address2 ?? "" },

    { name: "city", label: "City", type: "text", col: 3, value: form.city ?? "" },
    { name: "state", label: "State", type: "text", col: 3, value: form.state ?? "" },
    { name: "pincode", label: "Pincode", type: "text", col: 3, value: form.pincode ?? "" },
    { name: "address_country", label: "Country (Address)", type: "text", col: 3, value: form.address_country ?? "" },

    {
      name: "status",
      label: "Status",
      type: "select",
      col: 3,
      value: ((form.status ?? "active") as any) || "active",
      options: [
        { label: "Active", value: "active" },
        { label: "On Hold", value: "on-hold" },
        { label: "Inactive", value: "inactive" },
      ],
    },

    { name: "hr_enabled", label: "Enable HR", type: "checkbox", col: 3, value: !!form.hr_enabled },
    { name: "payroll_enabled", label: "Enable Payroll", type: "checkbox", col: 3, value: !!form.payroll_enabled },
    { name: "attendance_enabled", label: "Enable Attendance", type: "checkbox", col: 3, value: !!form.attendance_enabled },

    { name: "notes", label: "Internal Notes", type: "textarea", col: 12, value: form.notes ?? "" },
  ];
}
