"use client";

import { useState, useEffect } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";

export const salaryComponentFormMeta = {
  title: "Update Salary Component",
  subtitle: "Define earning and deduction components used in payroll groups.",
};

type SalaryComponentFormProps = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function SalaryComponentForm({
  row,
  action,
  onClose,
  onTitleChange,
}: SalaryComponentFormProps) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  // -------- TITLE META --------
  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") {
      onTitleChange("New Salary Component", "Create a new salary component.");
    } else {
      onTitleChange(
        salaryComponentFormMeta.title,
        salaryComponentFormMeta.subtitle
      );
    }
  }, [action, onTitleChange]);

  // -------- INITIAL DATA FROM ROW --------
  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      componentType: (row?.componentType as FieldValue) ?? "earning", // earning | deduction
      componentCode: (row?.componentCode as FieldValue) ?? "",
      componentName: (row?.componentName as FieldValue) ?? "",
      shortName: (row?.shortName as FieldValue) ?? "",
      calcType: (row?.calcType as FieldValue) ?? "fixed", // fixed | percent
      baseOn: (row?.baseOn as FieldValue) ?? "gross", // gross | basic | ctc (future)
      defaultAmount: (row?.defaultAmount as FieldValue) ?? "",
      defaultPercent: (row?.defaultPercent as FieldValue) ?? "",
      isMandatory:
        (row?.isMandatory as FieldValue | undefined) !== undefined
          ? (row?.isMandatory as FieldValue)
          : false,
      showOnPayslip:
        (row?.showOnPayslip as FieldValue | undefined) !== undefined
          ? (row?.showOnPayslip as FieldValue)
          : true,
      description: (row?.description as FieldValue) ?? "",
    };

    setForm(initial);
  }, [row, action]);

  const fields: DynamicField[] = [
    {
      type: "header",
      label: "Salary Component Details",
      name: "compHeader",
      col: 12,
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      col: 2,
      value: form.status ?? "active",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
    },
    {
      name: "componentType",
      label: "Component Type",
      type: "select",
      col: 3,
      value: form.componentType ?? "earning",
      options: [
        { label: "Earning", value: "earning" },
        { label: "Deduction", value: "deduction" },
      ],
    },
    {
      name: "componentCode",
      label: "Component Code",
      type: "text",
      placeholder: "BASIC, HRA, PF",
      col: 3,
      value: form.componentCode ?? "",
    },
    {
      name: "componentName",
      label: "Component Name",
      type: "text",
      placeholder: "Basic Salary, HRA, Provident Fund",
      col: 4,
      value: form.componentName ?? "",
    },
    {
      name: "shortName",
      label: "Short Name",
      type: "text",
      placeholder: "BASIC, HRA, PF",
      col: 2,
      value: form.shortName ?? "",
    },
    {
      name: "calcType",
      label: "Calculation Type",
      type: "select",
      col: 3,
      value: form.calcType ?? "fixed",
      options: [
        { label: "Fixed Amount", value: "fixed" },
        { label: "% of Base", value: "percent" },
      ],
    },
    {
      name: "baseOn",
      label: "Base On (for %)",
      type: "select",
      col: 3,
      value: form.baseOn ?? "gross",
      options: [
        { label: "Gross", value: "gross" },
        { label: "Basic", value: "basic" },
        { label: "CTC", value: "ctc" },
      ],
    },
    {
      name: "defaultAmount",
      label: "Default Amount",
      type: "number",
      col: 3,
      value: form.defaultAmount ?? "",
    },
    {
      name: "defaultPercent",
      label: "Default % (if % based)",
      type: "number",
      col: 3,
      value: form.defaultPercent ?? "",
    },
    {
      name: "isMandatory",
      label: "Mandatory in every group?",
      type: "checkbox",
      col: 3,
      value: form.isMandatory ?? false,
    },
    {
      name: "showOnPayslip",
      label: "Show on payslip?",
      type: "checkbox",
      col: 3,
      value: form.showOnPayslip ?? true,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      col: 12,
      placeholder: "Notes about how this component is used.",
      value: form.description ?? "",
    },
  ];

  const submitForm = () => {
    // TODO: wire to backend
    console.log("Submitting Salary Component:", form, "action:", action);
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
            <Button onClick={submitForm}>Save Component</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(SalaryComponentForm as any).formMeta = salaryComponentFormMeta;

export default SalaryComponentForm;
