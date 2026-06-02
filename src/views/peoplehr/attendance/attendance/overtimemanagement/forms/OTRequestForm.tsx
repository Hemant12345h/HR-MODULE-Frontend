"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { EMPLOYEES, minsToHHMM, hhmmToMins } from "./overtime.data";

export const otRequestFormMeta = {
  title: "New OT Request",
  subtitle: "Create OT request with time window, type, and reason.",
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

export default function OTRequestForm({ row, action, onClose }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    const base = row ? (row as any) : {};
    const emp = base.empCode ?? "E1002";
    setForm({
      date: base.date ?? ymdToday(),
      empCode: emp,
      otType: base.otType ?? "PostShift",
      fromTime: base.fromTime ?? "18:00",
      toTime: base.toTime ?? "19:00",
      reason: base.reason ?? "",
      attachRef: base.attachRef ?? "",
      submitNow: action === "edit" ? false : true,
    });
  }, [row, action]);

  const empOptions = useMemo(
    () => EMPLOYEES.map((e) => ({ label: `${e.empCode} • ${e.empName}`, value: e.empCode })),
    []
  );

  const requestedMins = useMemo(() => {
    const a = hhmmToMins(String(form.fromTime || ""));
    const b = hhmmToMins(String(form.toTime || ""));
    const diff = Math.max(0, b - a);
    return diff;
  }, [form.fromTime, form.toTime]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", name: "h1", col: 12, label: "Request" },

      { name: "date", label: "Date", type: "date", col: 3, value: form.date ?? ymdToday(), required: true },
      { name: "empCode", label: "Employee", type: "select", col: 9, value: form.empCode ?? "", options: empOptions, required: true },

      {
        name: "otType",
        label: "OT Type",
        type: "select",
        col: 4,
        value: form.otType ?? "PostShift",
        options: ["PreShift", "PostShift", "Holiday", "WeekOff", "Emergency"].map((x) => ({ label: x, value: x })),
        required: true,
      },

      { name: "fromTime", label: "From (HH:MM)", type: "text", col: 4, value: form.fromTime ?? "18:00", required: true },
      { name: "toTime", label: "To (HH:MM)", type: "text", col: 4, value: form.toTime ?? "19:00", required: true },

      { name: "reason", label: "Reason", type: "textarea", col: 12, value: form.reason ?? "", placeholder: "Why OT is needed…" },

      { name: "attachRef", label: "Attachment Ref (optional)", type: "text", col: 6, value: form.attachRef ?? "", placeholder: "Doc ID / URL / file token" },
      { name: "submitNow", label: "Submit now", type: "checkbox", col: 3, value: form.submitNow ?? true },
    ];
  }, [form, empOptions]);

  const submit = async () => {
    // ✅ integration point:
    // POST /attendance/ot/request  (employee/self)
    // payload: date, empCode, otType, fromTime, toTime, reason, attachRef, submitNow
    toast.success(action === "edit" ? "OT request updated (dummy)." : "OT request created (dummy).");
    onClose?.();
  };

  return (
    <div className="w-full h-full bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm layout={12} fields={fields} onChange={(name, value) => setForm((p) => ({ ...p, [name]: value }))} />

          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <div className="text-[13px] font-semibold">Preview</div>
            <div className="text-[12px] text-muted-foreground mt-1">
              Requested OT: <span className="text-foreground font-medium">{minsToHHMM(requestedMins)}</span>
            </div>
          </div>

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
