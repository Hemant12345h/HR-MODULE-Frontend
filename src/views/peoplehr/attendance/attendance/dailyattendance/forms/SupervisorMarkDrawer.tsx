"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

export const supervisorMarkMeta = {
  title: "Supervisor Actions",
  subtitle: "Mark attendance / fix exceptions (missing punch, wrong shift, geo mismatch) with remarks + audit trail.",
};

type Props = {
  action?: string | null; // mark | remark
  row?: RowData | null;
  onClose?: () => void;
};

export default function SupervisorMarkDrawer({ action, row, onClose }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    const base = row ? (row as any) : {};
    setForm({
      date: base.date ?? "",
      empCode: base.empCode ?? "",
      empName: base.empName ?? "",
      currentStatus: base.status ?? "",

      newStatus: base.status ?? "Present",
      inTime: base.inTime ?? "",
      outTime: base.outTime ?? "",
      shift: base.shift ?? "",

      overrideSource: "Manual",
      geoOverride: false,
      geoReason: base.geoReason ?? "",
      remarks: base.supervisorRemark ?? "",
      attachRef: "",
    });
  }, [row]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", name: "h1", col: 12, label: "Employee / Day" },

      { name: "date", label: "Date", type: "text", col: 3, value: form.date ?? "", disabled: true },
      { name: "empCode", label: "Emp Code", type: "text", col: 3, value: form.empCode ?? "", disabled: true },
      { name: "empName", label: "Employee", type: "text", col: 6, value: form.empName ?? "", disabled: true },

      { type: "header", name: "h2", col: 12, label: "Mark / Fix" },

      {
        name: "newStatus",
        label: "New Status",
        type: "select",
        col: 4,
        value: form.newStatus ?? "Present",
        options: ["Present", "Absent", "Late", "Half-day", "On duty", "WFH"].map((x) => ({ label: x, value: x })),
        required: true,
      },
      { name: "shift", label: "Shift", type: "text", col: 8, value: form.shift ?? "", placeholder: "GEN (09:00-18:00)" },

      { name: "inTime", label: "In Time", type: "text", col: 3, value: form.inTime ?? "", placeholder: "09:00" },
      { name: "outTime", label: "Out Time", type: "text", col: 3, value: form.outTime ?? "", placeholder: "18:00" },

      {
        name: "overrideSource",
        label: "Override Source",
        type: "select",
        col: 3,
        value: form.overrideSource ?? "Manual",
        options: ["Manual", "Biometric", "Geo", "Mobile"].map((x) => ({ label: x, value: x })),
      },

      { name: "geoOverride", label: "Override geo mismatch", type: "checkbox", col: 3, value: form.geoOverride ?? false },

      { name: "geoReason", label: "Geo override reason", type: "textarea", col: 12, value: form.geoReason ?? "", placeholder: "Why geo mismatch is being overridden…" },

      { name: "remarks", label: "Supervisor Remark", type: "textarea", col: 12, value: form.remarks ?? "", placeholder: "What changed + why…" },

      { name: "attachRef", label: "Attachment Ref (optional)", type: "text", col: 6, value: form.attachRef ?? "", placeholder: "Document ID / URL / file token" },
    ];
  }, [form]);

  const submit = async () => {
    // ✅ integration point: POST /attendance/mark or /attendance/override
    // await apiMarkAttendance({ ...form })

    toast.success("Attendance updated (dummy).");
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
            ✅ This should write audit trail: who changed, what changed, before/after punches, geo override reason, attachment token.
          </div>
        </div>
      </div>
    </div>
  );
}
