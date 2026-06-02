// peoplehr/organization/leaveattendance/leavemasters/LeaveMasterForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";
import { toast } from "react-toastify";

export const formMeta = {
  title: "Leave Type",
  subtitle: "Define rules for accruals, eligibility, carry forward and encashment.",
};

type LeaveMasterFormProps = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

export default function LeaveMasterForm({ row, action, onClose, onTitleChange }: LeaveMasterFormProps) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  /* ---------- TITLE META ---------- */
  useEffect(() => {
    if (!onTitleChange) return;
    if (action === "new") onTitleChange("New Leave Type", "Create a new leave type with policy rules.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  /* ---------- INITIAL DATA ---------- */
  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      leaveCode: (row?.leaveCode as FieldValue) ?? "",
      leaveName: (row?.leaveName as FieldValue) ?? "",

      paidType: (row?.paidType as FieldValue) ?? "paid",
      accrualType: (row?.accrualType as FieldValue) ?? "monthly",
      accrualRate: (row?.accrualRate as FieldValue) ?? 1,

      maxBalance: (row?.maxBalance as FieldValue) ?? 12,

      carryForward: (row?.carryForward as FieldValue) ?? "yes",
      carryForwardMax: (row?.carryForwardMax as FieldValue) ?? 6,

      encashment: (row?.encashment as FieldValue) ?? "no",

      minServiceDays: (row?.minServiceDays as FieldValue) ?? 0,
      appliesTo: (row?.appliesTo as FieldValue) ?? "All Employees",

      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",
      effectiveTo: (row?.effectiveTo as FieldValue) ?? "",

      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);
  }, [row, action]);

  const carryForwardOn = String(form.carryForward || "").toLowerCase() === "yes";

  const fields: DynamicField[] = useMemo(() => {
    const f: DynamicField[] = [
      { type: "header", label: "Basic", name: "h_basic", col: 12 },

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
        name: "businessUnit",
        label: "Business Unit",
        type: "select",
        col: 3,
        value: form.businessUnit ?? "Corporate",
        options: [
          { label: "Corporate", value: "Corporate" },
          { label: "Operations", value: "Operations" },
          { label: "Manufacturing", value: "Manufacturing" },
          { label: "All Units", value: "All Units" },
        ],
      },
      {
        name: "leaveCode",
        label: "Leave Code",
        type: "text",
        col: 2,
        placeholder: "CL, SL, EL…",
        value: form.leaveCode ?? "",
      },
      {
        name: "leaveName",
        label: "Leave Name",
        type: "text",
        col: 5,
        placeholder: "Casual Leave, Sick Leave…",
        value: form.leaveName ?? "",
      },

      { type: "header", label: "Accrual & Balance", name: "h_accrual", col: 12 },

      {
        name: "paidType",
        label: "Paid Type",
        type: "select",
        col: 3,
        value: form.paidType ?? "paid",
        options: [
          { label: "Paid", value: "paid" },
          { label: "Unpaid", value: "unpaid" },
        ],
      },
      {
        name: "accrualType",
        label: "Accrual Type",
        type: "select",
        col: 3,
        value: form.accrualType ?? "monthly",
        options: [
          { label: "Monthly", value: "monthly" },
          { label: "Yearly", value: "yearly" },
          { label: "One-time", value: "one-time" },
          { label: "No accrual", value: "none" },
        ],
      },
      {
        name: "accrualRate",
        label: "Accrual Rate",
        type: "number",
        col: 3,
        value: form.accrualRate ?? 1,
        placeholder: "e.g. 1",
      },
      {
        name: "maxBalance",
        label: "Max Balance",
        type: "number",
        col: 3,
        value: form.maxBalance ?? 12,
        placeholder: "e.g. 12",
      },

      { type: "header", label: "Carry Forward & Encashment", name: "h_carry", col: 12 },

      {
        name: "carryForward",
        label: "Carry Forward",
        type: "select",
        col: 4,
        value: form.carryForward ?? "yes",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
      },
      ...(carryForwardOn
        ? ([
            {
              name: "carryForwardMax",
              label: "Carry Forward Max",
              type: "number",
              col: 4,
              value: form.carryForwardMax ?? 6,
              placeholder: "e.g. 6",
            },
          ] as DynamicField[])
        : ([] as DynamicField[])),
      {
        name: "encashment",
        label: "Encashment",
        type: "select",
        col: 4,
        value: form.encashment ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },

      { type: "header", label: "Eligibility & Dates", name: "h_elig", col: 12 },

      {
        name: "minServiceDays",
        label: "Min Service Days",
        type: "number",
        col: 3,
        value: form.minServiceDays ?? 0,
        placeholder: "e.g. 180",
      },
      {
        name: "appliesTo",
        label: "Applies To",
        type: "select",
        col: 3,
        value: form.appliesTo ?? "All Employees",
        options: [
          { label: "All Employees", value: "All Employees" },
          { label: "Confirmed Employees", value: "Confirmed Employees" },
          { label: "Probation Employees", value: "Probation Employees" },
          { label: "Contract Employees", value: "Contract Employees" },
        ],
      },
      {
        name: "effectiveFrom",
        label: "Effective From",
        type: "text",
        col: 3,
        value: form.effectiveFrom ?? "2025-01-01",
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "effectiveTo",
        label: "Effective To",
        type: "text",
        col: 3,
        value: form.effectiveTo ?? "",
        placeholder: "YYYY-MM-DD (optional)",
      },

      {
        name: "notes",
        label: "Notes / Policy",
        type: "textarea",
        col: 12,
        value: form.notes ?? "",
        placeholder: "Short policy notes shown to HR and employees.",
      },
    ];

    return f;
  }, [form, carryForwardOn]);

  const submitForm = () => {
    const code = String(form.leaveCode || "").trim();
    const name = String(form.leaveName || "").trim();
    if (!code || !name) {
      toast.error("Leave Code and Leave Name are required.");
      return;
    }
    // TODO: wire to backend
    toast.success(action === "new" ? "Leave type created." : "Leave type updated.");
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm
            layout={12}
            fields={fields}
            onChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
          />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submitForm}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(LeaveMasterForm as any).formMeta = formMeta;
