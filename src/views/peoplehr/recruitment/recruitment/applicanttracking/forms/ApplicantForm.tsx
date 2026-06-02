// peoplehr/recruitment/recruitment/applicanttracking/ApplicantForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AddRowTablePro from "@/compos/AddRowTablePro/AddRowTablePro";
import type { AddRowColumn, AddRowRecord } from "@/compos/AddRowTablePro/types";

export const formMeta = {
  title: "Applicant",
  subtitle: "Candidate profile + pipeline stage + activity log.",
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

export default function ApplicantForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [activities, setActivities] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Applicant", "Create a candidate entry and start tracking.");
    else if (action === "clone") onTitleChange("Clone Applicant", "Copy candidate entry and change requisition/stage.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.candidateCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      candidateCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.candidateCode as FieldValue) ?? "",
      candidateName: (row?.candidateName as FieldValue) ?? "",
      email: (row?.email as FieldValue) ?? "",
      phone: (row?.phone as FieldValue) ?? "",

      reqCode: (row?.reqCode as FieldValue) ?? "",
      role: (row?.role as FieldValue) ?? "",
      location: (row?.location as FieldValue) ?? "Hyderabad",
      source: (row?.source as FieldValue) ?? "LinkedIn",

      stage: (row?.stage as FieldValue) ?? "Applied",
      decision: (row?.decision as FieldValue) ?? "In Progress",

      recruiter: (row?.recruiter as FieldValue) ?? "",
      expectedCtc: (row?.expectedCtc as FieldValue) ?? "",
      noticePeriod: (row?.noticePeriod as FieldValue) ?? "30",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existingActs = (row as any)?.activities as any[] | undefined;
    if (Array.isArray(existingActs) && existingActs.length) {
      setActivities(
        existingActs.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          date: x?.date || "",
          type: x?.type || "Call",
          outcome: x?.outcome || "",
          nextAction: x?.nextAction || "",
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setActivities([
        {
          _id: uid(),
          date: "2025-12-20",
          type: "Call",
          outcome: "Screening done",
          nextAction: "Schedule technical round",
          remarks: "Good communication.",
        },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Candidate", name: "h1", col: 12 },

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
      { name: "candidateCode", label: "Candidate Code", type: "text", col: 2, value: form.candidateCode ?? "", placeholder: "CAND-00021", required: true },
      { name: "candidateName", label: "Candidate Name", type: "text", col: 5, value: form.candidateName ?? "", placeholder: "Full name", required: true },

      { name: "email", label: "Email", type: "email", col: 4, value: form.email ?? "", placeholder: "name@email.com" },
      { name: "phone", label: "Phone", type: "text", col: 3, value: form.phone ?? "", placeholder: "+91-..." },

      { type: "header", label: "Requisition Mapping", name: "h2", col: 12 },

      { name: "reqCode", label: "Requisition Code", type: "text", col: 3, value: form.reqCode ?? "", placeholder: "JR-IT-2025-001", required: true },
      { name: "role", label: "Role", type: "text", col: 5, value: form.role ?? "", placeholder: "React / TS Developer", required: true },
      { name: "location", label: "Location", type: "text", col: 2, value: form.location ?? "Hyderabad" },
      {
        name: "source",
        label: "Source",
        type: "select",
        col: 2,
        value: form.source ?? "LinkedIn",
        options: [
          { label: "LinkedIn", value: "LinkedIn" },
          { label: "Referral", value: "Referral" },
          { label: "Career Page", value: "Career Page" },
          { label: "Agency", value: "Agency" },
          { label: "Walk-in", value: "Walk-in" },
          { label: "Other", value: "Other" },
        ],
      },

      { type: "header", label: "Pipeline", name: "h3", col: 12 },

      {
        name: "stage",
        label: "Stage",
        type: "select",
        col: 3,
        value: form.stage ?? "Applied",
        options: [
          { label: "Applied", value: "Applied" },
          { label: "Screening", value: "Screening" },
          { label: "Interview", value: "Interview" },
          { label: "Offer", value: "Offer" },
          { label: "Hired", value: "Hired" },
          { label: "Rejected", value: "Rejected" },
          { label: "Archived", value: "Archived" },
        ],
      },
      {
        name: "decision",
        label: "Decision",
        type: "select",
        col: 3,
        value: form.decision ?? "In Progress",
        options: [
          { label: "In Progress", value: "In Progress" },
          { label: "Pending Action", value: "Pending Action" },
          { label: "Pending Acceptance", value: "Pending Acceptance" },
          { label: "Selected", value: "Selected" },
          { label: "Not Selected", value: "Not Selected" },
          { label: "Archived", value: "Archived" },
        ],
      },
      { name: "recruiter", label: "Recruiter", type: "text", col: 3, value: form.recruiter ?? "", placeholder: "Name" },
      { name: "expectedCtc", label: "Expected CTC", type: "text", col: 3, value: form.expectedCtc ?? "", placeholder: "e.g. 12 LPA" },

      {
        name: "noticePeriod",
        label: "Notice Period (days)",
        type: "number",
        col: 3,
        value: form.noticePeriod ?? "30",
        placeholder: "30",
      },
      { name: "notes", label: "Notes", type: "textarea", col: 9, value: form.notes ?? "", placeholder: "Internal notes / risk flags." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "date", label: "Date", type: "date", required: true, grid: "170px" },
      {
        key: "type",
        label: "Type",
        type: "select",
        required: true,
        grid: "170px",
        options: [
          { label: "Call", value: "Call" },
          { label: "Email", value: "Email" },
          { label: "Interview", value: "Interview" },
          { label: "Assignment", value: "Assignment" },
          { label: "Offer", value: "Offer" },
          { label: "Other", value: "Other" },
        ],
      },
      { key: "outcome", label: "Outcome", type: "text", required: true, grid: "minmax(220px,1fr)", placeholder: "Screening done / Shortlisted..." },
      { key: "nextAction", label: "Next Action", type: "text", grid: "minmax(220px,1fr)", placeholder: "Schedule interview / share offer..." },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(240px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateAct = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.date || "").trim()) e.date = "Date required";
    if (!String(r.type || "").trim()) e.type = "Type required";
    if (!String(r.outcome || "").trim()) e.outcome = "Outcome required";
    return e;
  };

  const submitForm = () => {
    const code = String(form.candidateCode || "").trim();
    const name = String(form.candidateName || "").trim();
    const req = String(form.reqCode || "").trim();
    const role = String(form.role || "").trim();

    if (!code || !name || !req || !role) {
      toast.error("Candidate Code, Candidate Name, Requisition Code and Role are required.");
      return;
    }

    if (activities.some((x) => Object.keys(validateAct(x)).length)) {
      toast.error("Fix activity rows (Date + Type + Outcome required).");
      return;
    }

    const payload = {
      ...form,
      activities: activities.map((r, i) => ({ sno: i + 1, ...r })),
    };

    toast.success(action === "new" || action === "clone" ? "Applicant saved." : "Applicant updated.");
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
            title="Activity Log"
            subtitle="Every touchpoint must be logged for audit + clarity."
            columns={cols}
            rows={activities}
            onChange={setActivities}
            createEmptyRow={() => ({
              date: "",
              type: "Call",
              outcome: "",
              nextAction: "",
              remarks: "",
            })}
            validateRow={validateAct}
            maxRows={500}
            showSno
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

(ApplicantForm as any).formMeta = formMeta;
