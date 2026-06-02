"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { EMPLOYEES } from "./regularization.data";

export const regRequestFormMeta = {
  title: "New Regularization Request",
  subtitle: "Fix missing punch/late/wrong shift/forgot swipe with reason and attachment token.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // new | edit | clone
  onClose?: () => void;
};

function ymdToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function RegularizationRequestForm({ row, action, onClose }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    const r = row ? (row as any) : {};
    setForm({
      date: r.date ?? ymdToday(),
      empCode: r.empCode ?? "E1002",
      type: r.type ?? "Missing Punch",

      currentStatus: r.currentStatus ?? "Present",
      currentIn: r.currentIn ?? "",
      currentOut: r.currentOut ?? "",
      currentShift: r.currentShift ?? "",

      requestedStatus: r.requestedStatus ?? "Present",
      requestedIn: r.requestedIn ?? "",
      requestedOut: r.requestedOut ?? "",
      requestedShift: r.requestedShift ?? "",

      reason: r.reason ?? "",
      attachRef: r.attachRef ?? "",
      submitNow: action === "edit" ? false : true,
    });
  }, [row, action]);

  const empOptions = useMemo(
    () => EMPLOYEES.map((e) => ({ label: `${e.empCode} • ${e.empName}`, value: e.empCode })),
    []
  );

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", name: "h1", col: 12, label: "Request" },

      { name: "date", label: "Date", type: "date", col: 3, value: form.date ?? ymdToday(), required: true },
      { name: "empCode", label: "Employee", type: "select", col: 9, value: form.empCode ?? "", options: empOptions, required: true },

      {
        name: "type",
        label: "Regularization Type",
        type: "select",
        col: 6,
        value: form.type ?? "Missing Punch",
        options: ["Missing Punch", "Late", "Wrong Shift", "Forgot Swipe", "On Duty", "WFH"].map((x) => ({ label: x, value: x })),
        required: true,
      },

      { type: "header", name: "h2", col: 12, label: "Current (system)" },

      { name: "currentStatus", label: "Status", type: "text", col: 4, value: form.currentStatus ?? "", disabled: false, placeholder: "Present/Late/Absent..." },
      { name: "currentIn", label: "In Time", type: "text", col: 4, value: form.currentIn ?? "", placeholder: "09:00" },
      { name: "currentOut", label: "Out Time", type: "text", col: 4, value: form.currentOut ?? "", placeholder: "18:00" },
      { name: "currentShift", label: "Shift", type: "text", col: 12, value: form.currentShift ?? "", placeholder: "GEN (09:00-18:00)" },

      { type: "header", name: "h3", col: 12, label: "Requested (after fix)" },

      {
        name: "requestedStatus",
        label: "Requested Status",
        type: "select",
        col: 4,
        value: form.requestedStatus ?? "Present",
        options: ["Present", "Absent", "Late", "Half-day", "On duty", "WFH"].map((x) => ({ label: x, value: x })),
        required: true,
      },
      { name: "requestedIn", label: "Requested In", type: "text", col: 4, value: form.requestedIn ?? "", placeholder: "09:00" },
      { name: "requestedOut", label: "Requested Out", type: "text", col: 4, value: form.requestedOut ?? "", placeholder: "18:00" },
      { name: "requestedShift", label: "Requested Shift", type: "text", col: 12, value: form.requestedShift ?? "", placeholder: "GEN (09:00-18:00)" },

      { type: "header", name: "h4", col: 12, label: "Reason & Attachment" },

      { name: "reason", label: "Reason", type: "textarea", col: 12, value: form.reason ?? "", placeholder: "Explain what happened (missing punch, wrong shift etc.)" },
      { name: "attachRef", label: "Attachment Token/Ref (optional)", type: "text", col: 6, value: form.attachRef ?? "", placeholder: "Doc ID / URL / file token" },
      { name: "submitNow", label: "Submit now", type: "checkbox", col: 3, value: form.submitNow ?? true },
    ];
  }, [form, empOptions]);

  const submit = async () => {
    // ✅ integration:
    // POST /attendance/regularization/request
    // payload: date, empCode, type, requestedIn/out/shift/status, reason, attachRef, submitNow
    toast.success(action === "edit" ? "Regularization updated (dummy)." : "Regularization created (dummy).");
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

          <div className="text-[11px] text-muted-foreground">
            ✅ Audit trail must store: who requested, before/after, attachment ref, timestamps, approver actions.
          </div>
        </div>
      </div>
    </div>
  );
}
