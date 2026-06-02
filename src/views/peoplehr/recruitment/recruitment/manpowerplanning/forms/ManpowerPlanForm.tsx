// peoplehr/recruitment/recruitment/manpowerplanning/ManpowerPlanForm.tsx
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
  title: "Manpower Plan",
  subtitle: "Capture requested headcount, recruitment type, and target dates.",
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

export default function ManpowerPlanForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [lines, setLines] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Manpower Plan", "Create a new manpower plan request.");
    else if (action === "clone") onTitleChange("Clone Manpower Plan", "Copy an existing plan and adjust period.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.planCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      planCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.planCode as FieldValue) ?? "",
      planName: (row?.planName as FieldValue) ?? "",
      fiscalYear: (row?.fiscalYear as FieldValue) ?? "FY25",

      periodFrom: (row?.periodFrom as FieldValue) ?? "2025-04-01",
      periodTo: (row?.periodTo as FieldValue) ?? "2026-03-31",

      owner: (row?.owner as FieldValue) ?? "HRBP",
      approvalStatus: (row?.approvalStatus as FieldValue) ?? "Draft",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const rowLines = (row as any)?.lines as any[] | undefined;
    if (Array.isArray(rowLines) && rowLines.length) {
      setLines(
        rowLines.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          department: x?.department || "",
          role: x?.role || "",
          grade: x?.grade || "All",
          type: x?.type || "New",
          headcount: x?.headcount ?? 1,
          targetDate: x?.targetDate || "",
          budgeted: x?.budgeted ?? "yes",
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setLines([
        {
          _id: uid(),
          department: "IT",
          role: "Software Developer",
          grade: "G2",
          type: "New",
          headcount: 3,
          targetDate: "2025-06-15",
          budgeted: "yes",
          remarks: "ERP front-end team expansion.",
        },
        {
          _id: uid(),
          department: "HR",
          role: "Recruiter",
          grade: "G1",
          type: "Replacement",
          headcount: 1,
          targetDate: "2025-05-10",
          budgeted: "yes",
          remarks: "Backfill resigned role.",
        },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Plan Header", name: "h1", col: 12 },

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
        name: "planCode",
        label: "Plan Code",
        type: "text",
        col: 2,
        value: form.planCode ?? "",
        placeholder: "MP-FY25-CORP…",
        required: true,
      },
      {
        name: "planName",
        label: "Plan Name",
        type: "text",
        col: 5,
        value: form.planName ?? "",
        placeholder: "FY25 Corporate Manpower Plan",
        required: true,
      },

      { type: "header", label: "Period & Ownership", name: "h2", col: 12 },

      {
        name: "fiscalYear",
        label: "Fiscal Year",
        type: "select",
        col: 2,
        value: form.fiscalYear ?? "FY25",
        options: [
          { label: "FY24", value: "FY24" },
          { label: "FY25", value: "FY25" },
          { label: "FY26", value: "FY26" },
        ],
      },
      { name: "periodFrom", label: "Period From", type: "text", col: 3, value: form.periodFrom ?? "", placeholder: "YYYY-MM-DD" },
      { name: "periodTo", label: "Period To", type: "text", col: 3, value: form.periodTo ?? "", placeholder: "YYYY-MM-DD" },
      { name: "owner", label: "Owner", type: "text", col: 2, value: form.owner ?? "", placeholder: "HRBP / Dept Admin" },
      {
        name: "approvalStatus",
        label: "Approval",
        type: "select",
        col: 2,
        value: form.approvalStatus ?? "Draft",
        options: [
          { label: "Draft", value: "Draft" },
          { label: "In Review", value: "In Review" },
          { label: "Approved", value: "Approved" },
          { label: "Rejected", value: "Rejected" },
          { label: "Archived", value: "Archived" },
        ],
      },

      { type: "header", label: "Notes", name: "h3", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Context for approvals (budget/project)." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "department", label: "Department", type: "text", required: true, grid: "minmax(180px,1fr)", placeholder: "IT / HR / Ops" },
      { key: "role", label: "Role", type: "text", required: true, grid: "minmax(220px,1fr)", placeholder: "Software Developer" },
      { key: "grade", label: "Grade", type: "text", grid: "120px", placeholder: "G1 / G2" },
      {
        key: "type",
        label: "Type",
        type: "select",
        required: true,
        grid: "150px",
        options: [
          { label: "New", value: "New" },
          { label: "Replacement", value: "Replacement" },
          { label: "Intern", value: "Intern" },
          { label: "Contract", value: "Contract" },
        ],
      },
      { key: "headcount", label: "Headcount", type: "number", required: true, grid: "130px" },
      { key: "targetDate", label: "Target Date", type: "date", required: true, grid: "170px" },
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
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(240px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateLine = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.department || "").trim()) e.department = "Department required";
    if (!String(r.role || "").trim()) e.role = "Role required";
    const hc = Number(r.headcount ?? 0);
    if (!Number.isFinite(hc) || hc <= 0) e.headcount = "Headcount must be > 0";
    if (!String(r.type || "").trim()) e.type = "Type required";
    if (!String(r.targetDate || "").trim()) e.targetDate = "Target date required";
    if (!String(r.budgeted || "").trim()) e.budgeted = "Budgeted required";
    return e;
  };

  const submitForm = () => {
    const code = String(form.planCode || "").trim();
    const name = String(form.planName || "").trim();
    if (!code || !name) {
      toast.error("Plan Code and Plan Name are required.");
      return;
    }

    if (!lines.length || lines.some((x) => Object.keys(validateLine(x)).length)) {
      toast.error("Fix manpower lines (Dept + Role + Headcount + Target Date required).");
      return;
    }

    const totalHc = lines.reduce((sum, r) => sum + (Number(r.headcount) || 0), 0);

    const payload = {
      ...form,
      totalHeadcount: totalHc,
      lines: lines.map((r, i) => ({ sno: i + 1, ...r })),
    };

    toast.success(action === "new" || action === "clone" ? "Plan saved." : "Plan updated.");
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
            title="Manpower Lines"
            subtitle="Add requested headcount per department/role."
            columns={cols}
            rows={lines}
            onChange={setLines}
            createEmptyRow={() => ({
              department: "",
              role: "",
              grade: "",
              type: "New",
              headcount: 1,
              targetDate: "",
              budgeted: "yes",
              remarks: "",
            })}
            validateRow={validateLine}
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

(ManpowerPlanForm as any).formMeta = formMeta;
