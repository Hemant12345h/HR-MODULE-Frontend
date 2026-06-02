// peoplehr/recruitment/recruitment/offermanagement/OfferForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AddRowTablePro  from "@/compos/AddRowTablePro/AddRowTablePro";
import type { AddRowColumn, AddRowRecord } from "@/compos/AddRowTablePro/types";

export const formMeta = {
  title: "Offer",
  subtitle: "Offer header + compensation breakup + approvals + acceptance tracking.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit" | "clone"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function toNum(v: any) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function OfferForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [breakup, setBreakup] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Offer", "Create a new offer and route for approvals.");
    else if (action === "clone") onTitleChange("Clone Offer", "Copy offer details and change candidate/CTC.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.offerCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      offerCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.offerCode as FieldValue) ?? "",
      candidateCode: (row?.candidateCode as FieldValue) ?? "",
      candidateName: (row?.candidateName as FieldValue) ?? "",

      reqCode: (row?.reqCode as FieldValue) ?? "",
      role: (row?.role as FieldValue) ?? "",

      currency: (row?.currency as FieldValue) ?? "INR",
      ctc: (row?.ctc as FieldValue) ?? "",

      offerState: (row?.offerState as FieldValue) ?? "Draft",
      acceptanceState: (row?.acceptanceState as FieldValue) ?? "Pending",

      joiningDate: (row?.joiningDate as FieldValue) ?? "",
      sentOn: (row?.sentOn as FieldValue) ?? "",

      approver: (row?.approver as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existing = (row as any)?.breakup as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      setBreakup(
        existing.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          component: x?.component || "",
          monthly: x?.monthly ?? 0,
          yearly: x?.yearly ?? 0,
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setBreakup([
        { _id: uid(), component: "Basic", monthly: 50000, yearly: 600000, remarks: "" },
        { _id: uid(), component: "HRA", monthly: 20000, yearly: 240000, remarks: "" },
        { _id: uid(), component: "Special Allowance", monthly: 10000, yearly: 120000, remarks: "" },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Header", name: "h1", col: 12 },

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
      { name: "offerCode", label: "Offer Code", type: "text", col: 2, value: form.offerCode ?? "", placeholder: "OFF-00031", required: true },
      {
        name: "offerState",
        label: "Offer State",
        type: "select",
        col: 2,
        value: form.offerState ?? "Draft",
        options: [
          { label: "Draft", value: "Draft" },
          { label: "Approved", value: "Approved" },
          { label: "Sent", value: "Sent" },
          { label: "Withdrawn", value: "Withdrawn" },
          { label: "Joined", value: "Joined" },
        ],
      },
      {
        name: "acceptanceState",
        label: "Acceptance",
        type: "select",
        col: 3,
        value: form.acceptanceState ?? "Pending",
        options: [
          { label: "Pending", value: "Pending" },
          { label: "Accepted", value: "Accepted" },
          { label: "Rejected", value: "Rejected" },
        ],
      },

      { type: "header", label: "Candidate & Requisition", name: "h2", col: 12 },

      { name: "candidateCode", label: "Candidate Code", type: "text", col: 3, value: form.candidateCode ?? "", required: true },
      { name: "candidateName", label: "Candidate Name", type: "text", col: 5, value: form.candidateName ?? "", required: true },
      { name: "reqCode", label: "Requisition Code", type: "text", col: 2, value: form.reqCode ?? "", required: true },
      { name: "role", label: "Role", type: "text", col: 2, value: form.role ?? "", required: true },

      { type: "header", label: "Compensation", name: "h3", col: 12 },

      {
        name: "currency",
        label: "Currency",
        type: "select",
        col: 2,
        value: form.currency ?? "INR",
        options: [
          { label: "INR", value: "INR" },
          { label: "USD", value: "USD" },
          { label: "AED", value: "AED" },
          { label: "QAR", value: "QAR" },
        ],
      },
      { name: "ctc", label: "Target CTC", type: "text", col: 3, value: form.ctc ?? "", placeholder: "12 LPA / 90,000 per month", required: true },
      { name: "joiningDate", label: "Joining Date", type: "text", col: 3, value: form.joiningDate ?? "", placeholder: "YYYY-MM-DD", required: true },
      { name: "sentOn", label: "Sent On", type: "text", col: 2, value: form.sentOn ?? "", placeholder: "YYYY-MM-DD" },
      { name: "approver", label: "Approver", type: "text", col: 2, value: form.approver ?? "", placeholder: "HR Head / Director" },

      { type: "header", label: "Notes", name: "h4", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Audit-safe notes." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "component", label: "Component", type: "text", required: true, grid: "minmax(240px,1fr)", placeholder: "Basic / HRA / Variable..." },
      { key: "monthly", label: "Monthly", type: "number", required: true, grid: "160px" },
      { key: "yearly", label: "Yearly", type: "number", required: true, grid: "160px" },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(260px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.component || "").trim()) e.component = "Required";
    const m = toNum(r.monthly);
    const y = toNum(r.yearly);
    if (m < 0) e.monthly = ">= 0";
    if (y < 0) e.yearly = ">= 0";
    return e;
  };

  const totals = useMemo(() => {
    const monthly = breakup.reduce((s, r) => s + toNum(r.monthly), 0);
    const yearly = breakup.reduce((s, r) => s + toNum(r.yearly), 0);
    return { monthly, yearly };
  }, [breakup]);

  const submitForm = () => {
    const offerCode = String(form.offerCode || "").trim();
    const cand = String(form.candidateName || "").trim();
    const req = String(form.reqCode || "").trim();
    const role = String(form.role || "").trim();
    const ctc = String(form.ctc || "").trim();
    const joiningDate = String(form.joiningDate || "").trim();

    if (!offerCode || !cand || !req || !role || !ctc || !joiningDate) {
      toast.error("Offer Code, Candidate, Req, Role, Target CTC, Joining Date are required.");
      return;
    }

    if (!breakup.length || breakup.some((x) => Object.keys(validateRow(x)).length)) {
      toast.error("Fix breakup rows (Component required, values must be >= 0).");
      return;
    }

    const payload = {
      ...form,
      breakup: breakup.map((r, i) => ({ sno: i + 1, ...r })),
      totals,
    };

    toast.success(action === "new" || action === "clone" ? "Offer saved." : "Offer updated.");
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

          <AddRowTablePro
            title="Compensation Breakup"
            subtitle="Keep monthly/yearly consistent. Totals show at bottom."
            columns={cols}
            rows={breakup}
            onChange={setBreakup}
            createEmptyRow={() => ({ component: "", monthly: 0, yearly: 0, remarks: "" })}
            validateRow={validateRow}
            maxRows={50}
            showSno
            // footerRight={
            //   <div className="text-xs text-muted-foreground flex items-center gap-3">
            //     <span>
            //       Total Monthly: <span className="text-foreground font-medium">{totals.monthly.toLocaleString()}</span>
            //     </span>
            //     <span>
            //       Total Yearly: <span className="text-foreground font-medium">{totals.yearly.toLocaleString()}</span>
            //     </span>
            //   </div>
            // }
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

(OfferForm as any).formMeta = formMeta;
