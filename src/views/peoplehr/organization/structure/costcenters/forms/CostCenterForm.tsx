"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";

type CostCenterFormProps = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit" | "view" | "delete"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

export const formMeta = {
  title: "Update Cost Center",
  subtitle: "Manage cost allocation units and budgets.",
};

function CostCenterForm({
  row,
  action,
  onClose,
  onTitleChange,
}: CostCenterFormProps) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  /* ---------- TITLE META ---------- */
  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") {
      onTitleChange("New Cost Center", "Create a new cost allocation unit.");
    } else {
      onTitleChange(formMeta.title, formMeta.subtitle);
    }
  }, [action, onTitleChange]);

  /* ---------- INITIAL DATA FROM ROW ---------- */
  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      costCenterCode: (row?.costCenterCode as FieldValue) ?? "",
      costCenterName: (row?.costCenterName as FieldValue) ?? "",
      costGroup: (row?.costGroup as FieldValue) ?? "",
      linkedDepartment: (row?.linkedDepartment as FieldValue) ?? "",
      budget: (row?.budget as FieldValue) ?? "",
      isActive:
        (row?.isActive as FieldValue | undefined) !== undefined
          ? (row?.isActive as FieldValue)
          : true,
      ccRemarks: (row?.ccRemarks as FieldValue) ?? "",
    };

    setForm(initial);
  }, [row, action]);

  /* ---------- FIELDS DEFINITION ---------- */
  const fields: DynamicField[] = [
    {
      type: "header",
      label: "Cost Center Details",
      name: "ccHeader",
      col: 12,
    },
    {
      name: "costCenterCode",
      label: "Cost Center Code",
      type: "text",
      col: 4,
      placeholder: "CC101, FIN-C01",
      value: form.costCenterCode ?? "",
    },
    {
      name: "costCenterName",
      label: "Cost Center Name",
      type: "text",
      col: 5,
      placeholder: "Finance Cost Center",
      value: form.costCenterName ?? "",
    },
    {
      name: "costGroup",
      label: "Cost Group",
      type: "combo",
      col: 3,
      value: form.costGroup ?? "",
      options: [
        { label: "Administrative", value: "admin" },
        { label: "Operations", value: "operations" },
        { label: "Finance", value: "finance" },
        { label: "Production", value: "production" },
        { label: "Other", value: "other" },
      ],
    },
    {
      name: "linkedDepartment",
      label: "Linked Department",
      type: "select",
      col: 6,
      value: form.linkedDepartment ?? "",
      options: [
        { label: "Human Resources", value: "hr" },
        { label: "Finance", value: "finance" },
        { label: "Operations", value: "operations" },
        { label: "IT", value: "it" },
      ],
    },
    {
      name: "budget",
      label: "Annual Budget",
      type: "number",
      col: 3,
      value: form.budget ?? "",
    },
    {
      name: "isActive",
      label: "Active?",
      type: "checkbox",
      col: 3,
      value: form.isActive ?? true,
    },
    {
      name: "ccRemarks",
      label: "Remarks",
      type: "textarea",
      col: 12,
      value: form.ccRemarks ?? "",
      placeholder: "Any notes related to this cost center",
    },
  ];

  const submitForm = () => {
    // TODO: wire to backend API
    // console.log("Submitting Cost Center data:", form, "action:", action);
    // Optionally close after save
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

(CostCenterForm as any).formMeta = formMeta;

export default CostCenterForm;
