"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { EMPLOYEES } from "./RosterPlannerGrid";

export const rosterReplacementFormMeta = {
  title: "New Replacement",
  subtitle: "Create a temporary coverage/swap for a date range.",
};

type Props = {
  row?: RowData | null;
  action?: string | null;
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function RosterReplacementForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Replacement", "Assign coverage (who covers whom) for a period.");
    else if (action === "clone") onTitleChange("Clone Replacement", "Copy and adjust coverage.");
    else onTitleChange(rosterReplacementFormMeta.title, rosterReplacementFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const base = row ? (row as any) : {};
    setForm({
      fromEmp: base.fromEmp ?? "E1002",
      toEmp: base.toEmp ?? "E1004",
      fromDate: base.fromDate ?? ymdToday(),
      toDate: base.toDate ?? ymdToday(),
      reason: base.reason ?? "",
      needsApproval: base.status === "approved" ? false : true,
      notes: base.notes ?? "",
    });
  }, [row]);

  const empOptions = useMemo(() => EMPLOYEES.map((e) => ({ label: `${e.code} • ${e.name}`, value: e.code })), []);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Replacement Details", name: "h1", col: 12 },

      { name: "fromEmp", label: "Employee (Absent)", type: "select", col: 6, value: form.fromEmp ?? "", options: empOptions, required: true },
      { name: "toEmp", label: "Covered By", type: "select", col: 6, value: form.toEmp ?? "", options: empOptions, required: true },

      { name: "fromDate", label: "From", type: "date", col: 3, value: form.fromDate ?? ymdToday(), required: true },
      { name: "toDate", label: "To", type: "date", col: 3, value: form.toDate ?? ymdToday(), required: true },

      { type: "spacer", name: "sp1", col: 6 },

      { name: "needsApproval", label: "Needs approval", type: "checkbox", col: 3, value: form.needsApproval ?? true },

      { type: "spacer", name: "sp2", col: 9 },

      { name: "reason", label: "Reason", type: "textarea", col: 12, value: form.reason ?? "", placeholder: "Reason for replacement…" },
      { name: "notes", label: "Notes (optional)", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Any extra notes…" },
    ];
  }, [form, empOptions]);

  const submit = () => {
    toast.success(action === "edit" ? "Replacement updated (dummy)." : "Replacement created (dummy).");
    onClose?.();
  };

  return (
    <div className="w-full h-full bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm layout={12} fields={fields} onChange={(name, value) => setForm((p) => ({ ...p, [name]: value }))} />

          <div className="flex items-center justify-end gap-2 pt-2 border-t">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submit}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(RosterReplacementForm as any).formMeta = rosterReplacementFormMeta;
