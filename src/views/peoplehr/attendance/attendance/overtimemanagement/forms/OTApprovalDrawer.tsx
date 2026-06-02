"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { showConfirmToast } from "@/compos/other/ConfirmToast";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { computeActualOT, minsToHHMM } from "./overtime.data";

export const otApprovalDrawerMeta = {
  title: "Approve / Reject OT",
  subtitle: "Approve minutes (rules-based) and add approval remark.",
};

export default function OTApprovalDrawer({
  row,
  onClose,
}: {
  row: RowData | null;
  onClose?: () => void;
}) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    const r = row ? (row as any) : {};
    const work = Number(r.actualWorkMins || 0);
    const actualOt = computeActualOT(work);

    setForm({
      requestNo: r.requestNo ?? "",
      date: r.date ?? "",
      empName: r.empName ?? "",
      empCode: r.empCode ?? "",
      otType: r.otType ?? "",
      window: `${r.fromTime ?? "—"} → ${r.toTime ?? "—"}`,
      requested: minsToHHMM(Number(r.requestedMins || 0)),
      actual: minsToHHMM(actualOt),

      approvedMins: Number(r.approvedMins || 0) || actualOt,
      remark: r.approvalRemark ?? "",
    });
  }, [row]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", name: "h1", col: 12, label: "Request" },

      { name: "requestNo", label: "Request No", type: "text", col: 4, value: form.requestNo ?? "", disabled: true },
      { name: "date", label: "Date", type: "text", col: 3, value: form.date ?? "", disabled: true },
      { name: "otType", label: "Type", type: "text", col: 5, value: form.otType ?? "", disabled: true },

      { name: "empCode", label: "Emp Code", type: "text", col: 3, value: form.empCode ?? "", disabled: true },
      { name: "empName", label: "Employee", type: "text", col: 9, value: form.empName ?? "", disabled: true },

      { name: "window", label: "Window", type: "text", col: 6, value: form.window ?? "", disabled: true },
      { name: "requested", label: "Requested", type: "text", col: 3, value: form.requested ?? "", disabled: true },
      { name: "actual", label: "Policy Actual", type: "text", col: 3, value: form.actual ?? "", disabled: true },

      { type: "header", name: "h2", col: 12, label: "Approval" },

      { name: "approvedMins", label: "Approve Minutes", type: "number", col: 4, value: form.approvedMins ?? 0, required: true },
      { name: "remark", label: "Approval Remark", type: "textarea", col: 12, value: form.remark ?? "", placeholder: "Reason for approval/rounding/rejection…" },
    ];
  }, [form]);

  const approve = async () => {
    // ✅ integration:
    // POST /attendance/ot/approve { requestId, approvedMins, remark }
    toast.success("Approved (dummy).");
    onClose?.();
  };

  const reject = async () => {
    showConfirmToast({
      title: "Reject OT?",
      message: "This will mark the request as rejected.",
      yesLabel: "Reject",
      noLabel: "Cancel",
      onYes: async () => {
        // ✅ integration: POST /attendance/ot/reject { requestId, remark }
        toast.error("Rejected (dummy).");
        onClose?.();
      },
    });
  };

  if (!row) return <div className="p-4 text-xs text-muted-foreground">No selection.</div>;

  return (
    <div className="w-full h-full bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm layout={12} fields={fields} onChange={(name, value) => setForm((p) => ({ ...p, [name]: value }))} />

          <div className="flex items-center justify-end gap-2 pt-2 border-t">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>Close</Button>
            <Button variant="outline" className="rounded-none" onClick={reject}>Reject</Button>
            <Button className="rounded-none" onClick={approve}>Approve</Button>
          </div>

          <div className="text-[11px] text-muted-foreground">
            ✅ Save audit trail: approver, timestamp, approved mins, remark, before/after.
          </div>
        </div>
      </div>
    </div>
  );
}
