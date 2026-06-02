"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";

export const formMeta = {
  title: "Update Department",
  subtitle: "Manage your organisation's departments.",
};

type NewDepartmentFormProps = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit" | "view" | "delete"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function NewDepartmentForm({
  row,
  action,
  onClose,
  onTitleChange,
}: NewDepartmentFormProps) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  /* ---------- TITLE META ---------- */
  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") {
      onTitleChange("New Department", "Create a new department.");
    } else {
      onTitleChange(formMeta.title, formMeta.subtitle);
    }
  }, [action, onTitleChange]);

  /* ---------- INITIAL DATA FROM ROW ---------- */
  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      deptStatus: (row?.deptStatus as FieldValue) ?? "active",
      businessunit: (row?.businessunit as FieldValue) ?? "",
      departmentCode: (row?.departmentCode as FieldValue) ?? "",
      departmentName: (row?.departmentName as FieldValue) ?? "",
      shortName: (row?.shortName as FieldValue) ?? "",
      costCenterId: (row?.costCenterId as FieldValue) ?? "",
      hod: (row?.hod as FieldValue) ?? "",
      deptEmail: (row?.deptEmail as FieldValue) ?? "",
      deptPhone: (row?.deptPhone as FieldValue) ?? "",
      deptDescription: (row?.deptDescription as FieldValue) ?? "",
    };

    setForm(initial);
  }, [row, action]);

  /* ---------- FIELDS ---------- */
  const fields: DynamicField[] = [
    {
      type: "header",
      label: "Department Details",
      name: "deptHeader",
      col: 12,
    },
    {
      name: "deptStatus",
      label: "Status",
      type: "select",
      col: 2,
      value: form.deptStatus ?? "active",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
    },
    {
      name: "businessunit",
      label: "Business Unit",
      type: "combo",
      col: 3,
      value: form.businessunit ?? "",
      options: [
        { label: "Administrative", value: "admin" },
        { label: "Operations", value: "operations" },
        { label: "Finance", value: "finance" },
        { label: "Production", value: "production" },
        { label: "Other", value: "other" },
      ],
    },
    {
      name: "departmentCode",
      label: "Department Code",
      type: "text",
      placeholder: "e.g. HR01, FIN, OPS-01",
      col: 2,
      value: form.departmentCode ?? "",
    },
    {
      name: "departmentName",
      label: "Department Name",
      type: "text",
      col: 3,
      placeholder: "Human Resources, Finance, Operations",
      value: form.departmentName ?? "",
    },
    {
      name: "shortName",
      label: "Short Name",
      type: "text",
      placeholder: "HR, FIN, OPS",
      col: 2,
      value: form.shortName ?? "",
    },
    {
      name: "costCenterId",
      label: "Cost Center",
      type: "select",
      col: 3,
      value: form.costCenterId ?? "",
      options: [
        { label: "CC101 - Finance", value: "cc101" },
        { label: "CC202 - HR", value: "cc202" },
        { label: "CC301 - IT Ops", value: "cc301" },
        { label: "CC401 - Admin Support", value: "cc401" },
      ],
    },
    {
      name: "hod",
      label: "Head of Department",
      type: "select",
      col: 3,
      value: form.hod ?? "",
    },
    {
      name: "deptEmail",
      label: "Department Email",
      type: "email",
      col: 3,
      value: form.deptEmail ?? "",
    },
    {
      name: "deptPhone",
      label: "Contact Number",
      type: "text",
      col: 3,
      value: form.deptPhone ?? "",
    },
    {
      name: "deptDescription",
      label: "Description",
      type: "textarea",
      col: 12,
      placeholder: "Short notes about the department",
      value: form.deptDescription ?? "",
    },
  ];

  const submitForm = () => {
    // TODO: wire to backend
    // console.log("Submitting Department data:", form, "action:", action);
    // onClose?.();
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-5xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4">
          <DynamicForm
            layout={12}
            fields={fields}
            onChange={(name, value) =>
              setForm((prev) => ({ ...prev, [name]: value }))
            }
          />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button onClick={submitForm}>Save</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(NewDepartmentForm as any).formMeta = formMeta;

export default NewDepartmentForm;
