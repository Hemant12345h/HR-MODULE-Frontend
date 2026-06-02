// src/views/organization/forms/NewUnitForm.tsx
"use client";

import { useEffect, useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";

export const formMeta = {
  title: "Update Business Unit",
  subtitle: "Configure business unit structure, geography & scope.",
};

function NewUnitForm({
  row,
  action,
  onClose,
}: {
  row?: RowData | null;
  action?: string | null;
  onClose?: () => void;
}) {
  // 🔹 Core form state – seeded from UnitsGrid row
  const [form, setForm] = useState<Record<string, FieldValue>>(() => ({
    ...(row || {}),
  }));

  // when row/action changes (edit different unit / new unit) → reset form
  useEffect(() => {
    setForm({ ...(row || {}) });
  }, [row, action]);

  // 🔹 YOUR EXISTING FIELDS ARRAY + ONE EXTRA FIELD
  const fields: DynamicField[] = [
    {
      name: "unitLogo",
      label: "Business Unit Logo",
      type: "image",
      col: 12,
      max: 1,
      value: form.unitLogo ?? null,
    },
    {
      name: "unitCode",
      label: "Business Unit Code",
      type: "text",
      col: 3,
      value: form.unitCode ?? "",
    },
    {
      name: "unitName",
      label: "Business Unit Name",
      type: "text",
      col: 5,
      value: form.unitName ?? "",
    },
    {
      name: "unitShortName",
      label: "Short Name",
      type: "text",
      col: 4,
      value: form.unitShortName ?? "",
    },

    // 🔹 EXTRA FIELD (new)
    {
      name: "internalRef",
      label: "Internal Reference",
      type: "text",
      col: 3,
      value: form.internalRef ?? "",
    },

    {
      name: "parentOrganisation",
      label: "Parent Organisation",
      type: "combo",
      col: 3,
      value: form.parentOrganisation ?? "",
      options: [
        { label: "Default Organisation", value: "default-org" },
        { label: "Group Holding", value: "group-holding" },
      ],
    },
    {
      name: "businessLine",
      label: "Line of Business",
      type: "combo",
      col: 3,
      value: form.businessLine ?? "",
      options: [
        { label: "IT Services", value: "it-services" },
        { label: "Manufacturing", value: "manufacturing" },
        { label: "Construction", value: "construction" },
        { label: "Logistics", value: "logistics" },
        { label: "Retail", value: "retail" },
      ],
    },

    {
      name: "unitHead",
      label: "Business Unit Head",
      type: "text",
      col: 3,
      value: form.unitHead ?? "",
    },
    {
      name: "unitHeadEmail",
      label: "BU Head Email",
      type: "email",
      col: 3,
      value: form.unitHeadEmail ?? "",
    },
    {
      name: "unitHeadPhone",
      label: "BU Head Phone",
      type: "text",
      col: 3,
      value: form.unitHeadPhone ?? "",
    },

    {
      name: "region",
      label: "Region",
      type: "combo",
      col: 3,
      value: form.region ?? "",
      options: [
        { label: "India", value: "india" },
        { label: "Middle East", value: "middle-east" },
        { label: "Europe", value: "europe" },
        { label: "APAC", value: "apac" },
      ],
    },
    {
      name: "country",
      label: "Country",
      type: "combo",
      col: 3,
      value: form.country ?? "",
      options: [
        { label: "India", value: "india" },
        { label: "UAE", value: "uae" },
        { label: "Singapore", value: "singapore" },
        { label: "UK", value: "uk" },
      ],
    },
    {
      name: "timezone",
      label: "Time Zone",
      type: "select",
      col: 3,
      value: form.timezone ?? "",
      options: [
        { label: "IST (UTC+5:30)", value: "asia-kolkata" },
        { label: "GST (UTC+4)", value: "asia-dubai" },
        { label: "CET (UTC+1)", value: "europe-berlin" },
        { label: "UTC", value: "utc" },
      ],
    },

    {
      name: "currency",
      label: "Primary Currency",
      type: "select",
      col: 3,
      value: form.currency ?? "",
      options: [
        { label: "INR", value: "INR" },
        { label: "AED", value: "AED" },
        { label: "USD", value: "USD" },
        { label: "EUR", value: "EUR" },
      ],
    },
    {
      name: "officialEmail",
      label: "Official BU Email",
      type: "email",
      col: 3,
      value: form.officialEmail ?? "",
    },
    {
      name: "officialPhone",
      label: "Official BU Phone",
      type: "text",
      col: 3,
      value: form.officialPhone ?? "",
    },

    {
      name: "address",
      label: "Primary Office Address",
      type: "textarea",
      col: 12,
      value: form.address ?? "",
    },
    {
      name: "city",
      label: "City",
      type: "text",
      col: 3,
      value: form.city ?? "",
    },
    {
      name: "state",
      label: "State / Province",
      type: "text",
      col: 3,
      value: form.state ?? "",
    },
    {
      name: "pincode",
      label: "Pincode",
      type: "number",
      col: 3,
      value: form.pincode ?? "",
    },

    {
      name: "goLiveDate",
      label: "Go-Live Date",
      type: "date",
      col: 3,
      value: form.goLiveDate ?? "",
    },

    {
      name: "status",
      label: "Status",
      type: "select",
      col: 3,
      value: form.status ?? "",
      options: [
        { label: "Active", value: "active" },
        { label: "On Hold", value: "on-hold" },
        { label: "Inactive", value: "inactive" },
      ],
    },

    {
      name: "hrEnabled",
      label: "Enable HR for this Unit",
      type: "checkbox",
      col: 3,
      value: form.hrEnabled ?? false,
    },
    {
      name: "payrollEnabled",
      label: "Enable Payroll for this Unit",
      type: "checkbox",
      col: 3,
      value: form.payrollEnabled ?? false,
    },
    {
      name: "attendanceEnabled",
      label: "Enable Attendance Tracking",
      type: "checkbox",
      col: 3,
      value: form.attendanceEnabled ?? false,
    },

    {
      name: "notes",
      label: "Internal Notes",
      type: "textarea",
      col: 12,
      value: form.notes ?? "",
    },
  ];

  const submitForm = () => {
    // later: POST / PUT to backend with `form`
    // console.log("submit unit", action, form);
    alert("Business Unit details saved!");
  };

  const handleClear = () => {
    setForm({});
  };

  return (
    <div className="p-6">
      <Card className="p-6 relative">
        
        <DynamicForm
          layout={12}
          fields={fields}
          onChange={(name, value) =>
            setForm((prev) => ({ ...prev, [name]: value }))
          }
        />

        <div className="flex justify-end mt-6 gap-3">
          <Button
            variant="outline"
            onClick={handleClear}
            className="rounded-none btn-pressable"
          >
            Clear
          </Button>

          <Button
            variant="outline"
            onClick={() => onClose?.()}
            className="rounded-none btn-pressable"
          >
            Cancel
          </Button>

          <Button
            onClick={submitForm}
            className="rounded-none btn-pressable"
          >
            Save Unit
          </Button>
        </div>
      </Card>
    </div>
  );
}

(NewUnitForm as any).formMeta = formMeta;

export default NewUnitForm;
