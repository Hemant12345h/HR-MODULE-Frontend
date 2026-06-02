// peoplehr/recruitment/recruitment/jobrequisitions/JobRequisitionForm.tsx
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
  title: "Job Requisition",
  subtitle: "Create hiring request header + position lines. Keep it auditable.",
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

export default function JobRequisitionForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [lines, setLines] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Job Requisition", "Create a new requisition for hiring.");
    else if (action === "clone") onTitleChange("Clone Job Requisition", "Copy an existing requisition and adjust details.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.reqCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      reqCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.reqCode as FieldValue) ?? "",
      reqTitle: (row?.reqTitle as FieldValue) ?? "",

      department: (row?.department as FieldValue) ?? "IT",
      location: (row?.location as FieldValue) ?? "Hyderabad",

      priority: (row?.priority as FieldValue) ?? "Medium",
      employmentType: (row?.employmentType as FieldValue) ?? "Full-time",

      hiringManager: (row?.hiringManager as FieldValue) ?? "",
      recruiter: (row?.recruiter as FieldValue) ?? "",
      targetDate: (row?.targetDate as FieldValue) ?? "",

      approval: (row?.approval as FieldValue) ?? "Draft",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const rowLines = (row as any)?.lines as any[] | undefined;
    if (Array.isArray(rowLines) && rowLines.length) {
      setLines(
        rowLines.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          role: x?.role || "",
          grade: x?.grade || "",
          openings: x?.openings ?? 1,
          experience: x?.experience || "0-2",
          skills: x?.skills || "",
          budgeted: x?.budgeted ?? "yes",
          targetDate: x?.targetDate || "",
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setLines([
        {
          _id: uid(),
          role: "Software Developer (React/TS)",
          grade: "G2",
          openings: 3,
          experience: "2-4",
          skills: "React, TypeScript, Tailwind",
          budgeted: "yes",
          targetDate: "2026-01-15",
          remarks: "ERP front-end delivery timeline.",
        },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Requisition Header", name: "h1", col: 12 },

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
        name: "reqCode",
        label: "Requisition Code",
        type: "text",
        col: 2,
        value: form.reqCode ?? "",
        placeholder: "JR-IT-2025-001…",
        required: true,
      },
      {
        name: "reqTitle",
        label: "Requisition Title",
        type: "text",
        col: 5,
        value: form.reqTitle ?? "",
        placeholder: "React / TS Developer",
        required: true,
      },

      { type: "header", label: "Department & Planning", name: "h2", col: 12 },

      { name: "department", label: "Department", type: "text", col: 3, value: form.department ?? "IT" },
      { name: "location", label: "Location", type: "text", col: 3, value: form.location ?? "Hyderabad" },

      {
        name: "priority",
        label: "Priority",
        type: "select",
        col: 2,
        value: form.priority ?? "Medium",
        options: [
          { label: "Low", value: "Low" },
          { label: "Medium", value: "Medium" },
          { label: "High", value: "High" },
          { label: "Critical", value: "Critical" },
        ],
      },
      {
        name: "employmentType",
        label: "Employment Type",
        type: "select",
        col: 2,
        value: form.employmentType ?? "Full-time",
        options: [
          { label: "Full-time", value: "Full-time" },
          { label: "Part-time", value: "Part-time" },
          { label: "Contract", value: "Contract" },
          { label: "Intern", value: "Intern" },
        ],
      },
      { name: "targetDate", label: "Target Date", type: "text", col: 2, value: form.targetDate ?? "", placeholder: "YYYY-MM-DD" },

      { type: "header", label: "Owners & Approval", name: "h3", col: 12 },

      { name: "hiringManager", label: "Hiring Manager", type: "text", col: 4, value: form.hiringManager ?? "", placeholder: "Name" },
      { name: "recruiter", label: "Recruiter", type: "text", col: 4, value: form.recruiter ?? "", placeholder: "Name" },
      {
        name: "approval",
        label: "Approval",
        type: "select",
        col: 4,
        value: form.approval ?? "Draft",
        options: [
          { label: "Draft", value: "Draft" },
          { label: "In Review", value: "In Review" },
          { label: "Approved", value: "Approved" },
          { label: "Rejected", value: "Rejected" },
          { label: "Archived", value: "Archived" },
        ],
      },

      { type: "header", label: "Notes", name: "h4", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Context for approvals / budget." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "role", label: "Role / Position", type: "text", required: true, grid: "minmax(260px,1fr)", placeholder: "Software Developer" },
      { key: "grade", label: "Grade", type: "text", grid: "140px", placeholder: "G1 / G2" },
      { key: "openings", label: "Openings", type: "number", required: true, grid: "140px" },
      {
        key: "experience",
        label: "Experience",
        type: "select",
        required: true,
        grid: "160px",
        options: [
          { label: "0-2", value: "0-2" },
          { label: "2-4", value: "2-4" },
          { label: "4-7", value: "4-7" },
          { label: "7+", value: "7+" },
        ],
      },
      { key: "skills", label: "Skills", type: "text", grid: "minmax(260px,1fr)", placeholder: "React, TS, SQL" },
      {
        key: "budgeted",
        label: "Budgeted",
        type: "select",
        required: true,
        grid: "140px",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
      },
      { key: "targetDate", label: "Target Date", type: "date", required: true, grid: "170px" },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(240px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateLine = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.role || "").trim()) e.role = "Role required";
    const o = Number(r.openings ?? 0);
    if (!Number.isFinite(o) || o <= 0) e.openings = "Openings must be > 0";
    if (!String(r.experience || "").trim()) e.experience = "Experience required";
    if (!String(r.budgeted || "").trim()) e.budgeted = "Budgeted required";
    if (!String(r.targetDate || "").trim()) e.targetDate = "Target date required";
    return e;
  };

  const submitForm = () => {
    const code = String(form.reqCode || "").trim();
    const title = String(form.reqTitle || "").trim();
    if (!code || !title) {
      toast.error("Requisition Code and Requisition Title are required.");
      return;
    }

    if (!lines.length || lines.some((x) => Object.keys(validateLine(x)).length)) {
      toast.error("Fix position lines (Role + Openings + Target Date required).");
      return;
    }

    const totalOpenings = lines.reduce((sum, r) => sum + (Number(r.openings) || 0), 0);

    const payload = {
      ...form,
      totalOpenings,
      lines: lines.map((r, i) => ({ sno: i + 1, ...r })),
    };

    toast.success(action === "new" || action === "clone" ? "Requisition saved." : "Requisition updated.");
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
            title="Positions"
            subtitle="Add roles/openings and recruitment requirements."
            columns={cols}
            rows={lines}
            onChange={setLines}
            createEmptyRow={() => ({
              role: "",
              grade: "",
              openings: 1,
              experience: "0-2",
              skills: "",
              budgeted: "yes",
              targetDate: "",
              remarks: "",
            })}
            validateRow={validateLine}
            maxRows={300}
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

(JobRequisitionForm as any).formMeta = formMeta;
