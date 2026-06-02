// peoplehr/employees/employees/inactiveemployees/forms/InactiveEmployeeRehireForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

export const formMeta = {
  title: "Rehire",
  subtitle: "Re-activate an exited employee with new joining + org allocation.",
};

type Props = {
  row?: RowData | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

export default function InactiveEmployeeRehireForm({ row, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    if (!onTitleChange) return;
    const name = String(row?.fullName || "Employee");
    const code = String(row?.empCode || "");
    onTitleChange(`Rehire – ${name}${code ? ` (${code})` : ""}`, formMeta.subtitle);
  }, [row, onTitleChange]);

  useEffect(() => {
    setForm({
      empCode: String(row?.empCode || ""),
      fullName: String(row?.fullName || ""),

      rehireMode: "Reactivate Same Code",
      newJoinDate: "2026-01-01",

      businessUnit: String(row?.businessUnit || "Corporate"),
      department: String(row?.department || "PeopleOps"),
      designation: String(row?.designation || ""),
      location: String(row?.location || "Ahmedabad"),
      manager: "",

      probationDays: 90,
      remarks: "",
    });
  }, [row]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Employee", name: "h1", col: 12 },

      { name: "empCode", label: "Employee Code", type: "text", col: 3, value: form.empCode ?? "", required: true, placeholder: "EMP-00012" },
      { name: "fullName", label: "Full Name", type: "text", col: 6, value: form.fullName ?? "", required: true, placeholder: "Employee name" },

      { type: "header", label: "Rehire Setup", name: "h2", col: 12 },

      {
        name: "rehireMode",
        label: "Rehire Mode",
        type: "select",
        col: 4,
        value: form.rehireMode ?? "Reactivate Same Code",
        options: [
          { label: "Reactivate Same Code", value: "Reactivate Same Code" },
          { label: "Create New Code", value: "Create New Code" },
        ],
      },
      { name: "newJoinDate", label: "New Join Date", type: "text", col: 3, value: form.newJoinDate ?? "2026-01-01", required: true, placeholder: "YYYY-MM-DD" },
      { name: "probationDays", label: "Probation (Days)", type: "text", col: 3, value: form.probationDays ?? 90, placeholder: "90" },

      { type: "header", label: "Organization", name: "h3", col: 12 },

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
      { name: "department", label: "Department", type: "text", col: 3, value: form.department ?? "", required: true, placeholder: "Department" },
      { name: "designation", label: "Designation", type: "text", col: 3, value: form.designation ?? "", required: true, placeholder: "Designation" },
      { name: "location", label: "Location", type: "text", col: 3, value: form.location ?? "", placeholder: "Ahmedabad / Mundra ..." },
      { name: "manager", label: "Reporting Manager", type: "text", col: 4, value: form.manager ?? "", placeholder: "Manager name" },

      { type: "header", label: "Notes", name: "h4", col: 12 },
      { name: "remarks", label: "Remarks", type: "textarea", col: 12, value: form.remarks ?? "", placeholder: "Reason for rehire, reference, approvals (optional)" },
    ];
  }, [form]);

  const submit = () => {
    const mode = String(form.rehireMode || "");
    const join = String(form.newJoinDate || "").trim();
    const dept = String(form.department || "").trim();
    const desig = String(form.designation || "").trim();
    const code = String(form.empCode || "").trim();
    const name = String(form.fullName || "").trim();

    if (!code || !name) return toast.error("Employee Code and Name are required.");
    if (!join) return toast.error("New Join Date is required.");
    if (!dept || !desig) return toast.error("Department and Designation are required.");

    const payload = { ...form, action: "rehire", mode };

    toast.success("Employee rehire initiated.");
    onClose?.();
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm layout={12} fields={fields} onChange={(name, value) => setForm((p) => ({ ...p, [name]: value }))} />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none text-xs" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none text-xs" onClick={submit}>
              Confirm Rehire
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(InactiveEmployeeRehireForm as any).formMeta = formMeta;
