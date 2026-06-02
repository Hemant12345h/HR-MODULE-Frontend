"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { showConfirmToast } from "@/compos/other/ConfirmToast";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

export const regApprovalMeta = {
  title: "Approve / Reject Regularization",
  subtitle: "Verify timeline, approve corrected punches/shift/status, add remark.",
};

export default function RegularizationApprovalDrawer({
  row,
  onClose,
}: {
  row: RowData | null;
  onClose?: () => void;
}) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  useEffect(() => {
    const r = row ? (row as any) : {};
    setForm({
      reqNo: r.reqNo ?? "",
      date: r.date ?? "",
      empName: r.empName ?? "",
      empCode: r.empCode ?? "",
      type: r.type ?? "",

      current: `${r.currentIn ?? "—"} → ${r.currentOut ?? "—"} • ${r.currentShift ?? "—"} • ${r.currentStatus ?? "—"}`,
      requested: `${r.requestedIn ?? "—"} → ${r.requestedOut ?? "—"} • ${r.requestedShift ?? "—"} • ${r.requestedStatus ?? "—"}`,

      approvedStatus: r.requestedStatus ?? "Present",
      approvedIn: r.requestedIn ?? "",
      approvedOut: r.requestedOut ?? "",
      approvedShift: r.requestedShift ?? "",

      remark: r.approvalRemark ?? "",
    });
  }, [row]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", name: "h1", col: 12, label: "Request" },

      { name: "reqNo", label: "Req No", type: "text", col: 4, value: form.reqNo ?? "", disabled: true },
      { name: "date", label: "Date", type: "text", col: 3, value: form.date ?? "", disabled: true },
      { name: "type", label: "Type", type: "text", col: 5, value: form.type ?? "", disabled: true },

      { name: "empCode", label: "Emp Code", type: "text", col: 3, value: form.empCode ?? "", disabled: true },
      { name: "empName", label: "Employee", type: "text", col: 9, value: form.empName ?? "", disabled: true },

      { name: "current", label: "Current", type: "textarea", col: 12, value: form.current ?? "", disabled: true },
      { name: "requested", label: "Requested", type: "textarea", col: 12, value: form.requested ?? "", disabled: true },

      { type: "header", name: "h2", col: 12, label: "Approval Decision" },

      {
        name: "approvedStatus",
        label: "Approve Status",
        type: "select",
        col: 4,
        value: form.approvedStatus ?? "Present",
        options: ["Present", "Absent", "Late", "Half-day", "On duty", "WFH"].map((x) => ({ label: x, value: x })),
        required: true,
      },
      { name: "approvedIn", label: "Approve In", type: "text", col: 4, value: form.approvedIn ?? "", placeholder: "09:00" },
      { name: "approvedOut", label: "Approve Out", type: "text", col: 4, value: form.approvedOut ?? "", placeholder: "18:00" },
      { name: "approvedShift", label: "Approve Shift", type: "text", col: 12, value: form.approvedShift ?? "", placeholder: "GEN (09:00-18:00)" },

      { name: "remark", label: "Approval Remark", type: "textarea", col: 12, value: form.remark ?? "", placeholder: "Why approved/rejected, rounding, evidence…" },
    ];
  }, [form]);

  const approve = async () => {
    // ✅ integration:
    // POST /attendance/regularization/approve { requestId, approvedIn, approvedOut, approvedShift, approvedStatus, remark }
    toast.success("Approved (dummy).");
    onClose?.();
  };

  const reject = async () => {
    showConfirmToast({
      title: "Reject request?",
      message: "This will mark the request as rejected.",
      yesLabel: "Reject",
      noLabel: "Cancel",
      onYes: async () => {
        // ✅ integration:
        // POST /attendance/regularization/reject { requestId, remark }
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
            ✅ Must write audit trail: approver, timestamp, before/after, remark.
          </div>
        </div>
      </div>
    </div>
  );
}
