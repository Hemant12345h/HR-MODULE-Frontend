// peoplehr/recruitment/onboarding/joiningformalities/forms/JoiningFormalitiesForm.tsx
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
  title: "Joining Formalities",
  subtitle: "Define day-1 formalities steps and acknowledgements.",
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

export default function JoiningFormalitiesForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [steps, setSteps] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Formality", "Create a day-1 joining formalities template.");
    else if (action === "clone") onTitleChange("Clone Formality", "Copy formalities template and adjust steps.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.formalityCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      formalityCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.formalityCode as FieldValue) ?? "",
      formalityName: (row?.formalityName as FieldValue) ?? "",
      category: (row?.category as FieldValue) ?? "General",
      version: (row?.version as FieldValue) ?? "v1.0",

      isDefault: (row?.isDefault as FieldValue) ?? "no",
      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",

      owner: (row?.owner as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existing = (row as any)?.steps as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      setSteps(
        existing.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          step: x?.step || "",
          department: x?.department || "HR",
          mandatory: x?.mandatory ?? "yes",
          dueDays: x?.dueDays ?? 0,
          proofType: x?.proofType ?? "Task",
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setSteps([
        { _id: uid(), step: "Collect signed appointment letter copy", department: "HR", proofType: "Document", mandatory: "yes", dueDays: 0, remarks: "" },
        { _id: uid(), step: "Policy acknowledgement (HR policies)", department: "HR", proofType: "Compliance", mandatory: "yes", dueDays: 0, remarks: "" },
        { _id: uid(), step: "ID card / Access badge issue", department: "Admin", proofType: "Task", mandatory: "yes", dueDays: 0, remarks: "" },
        { _id: uid(), step: "Create payroll setup (bank/UAN/PF)", department: "Finance", proofType: "Task", mandatory: "no", dueDays: 2, remarks: "" },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Formality Header", name: "h1", col: 12 },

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
      { name: "formalityCode", label: "Formality Code", type: "text", col: 3, value: form.formalityCode ?? "", required: true, placeholder: "JF-0016" },
      { name: "formalityName", label: "Formality Name", type: "text", col: 4, value: form.formalityName ?? "", required: true, placeholder: "Corporate – Day 1 Formalities" },

      { type: "header", label: "Rules", name: "h2", col: 12 },

      {
        name: "category",
        label: "Category",
        type: "select",
        col: 3,
        value: form.category ?? "General",
        options: [
          { label: "General", value: "General" },
          { label: "Operations", value: "Operations" },
          { label: "Interns", value: "Interns" },
          { label: "Contract", value: "Contract" },
          { label: "Security", value: "Security" },
          { label: "Archive", value: "Archive" },
        ],
      },
      { name: "version", label: "Version", type: "text", col: 2, value: form.version ?? "v1.0", placeholder: "v1.0" },
      {
        name: "isDefault",
        label: "Default",
        type: "select",
        col: 2,
        value: form.isDefault ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      { name: "effectiveFrom", label: "Effective From", type: "text", col: 3, value: form.effectiveFrom ?? "2025-01-01", placeholder: "YYYY-MM-DD" },
      { name: "owner", label: "Owner", type: "text", col: 2, value: form.owner ?? "", placeholder: "HR Ops / Admin" },

      { type: "header", label: "Notes", name: "h3", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Internal notes / usage guidance." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "step", label: "Step / Formality", type: "text", required: true, grid: "minmax(340px,1fr)", placeholder: "ID card issue, policy sign-off..." },
      {
        key: "department",
        label: "Department",
        type: "select",
        required: true,
        grid: "180px",
        options: [
          { label: "HR", value: "HR" },
          { label: "IT", value: "IT" },
          { label: "Admin", value: "Admin" },
          { label: "Security", value: "Security" },
          { label: "Finance", value: "Finance" },
          { label: "Hiring Manager", value: "Hiring Manager" },
        ],
      },
      {
        key: "proofType",
        label: "Proof Type",
        type: "select",
        required: true,
        grid: "160px",
        options: [
          { label: "Task", value: "Task" },
          { label: "Document", value: "Document" },
          { label: "Compliance", value: "Compliance" },
          { label: "System Access", value: "System Access" },
        ],
      },
      {
        key: "mandatory",
        label: "Mandatory",
        type: "select",
        required: true,
        grid: "140px",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
      },
      { key: "dueDays", label: "Due (Days)", type: "number", grid: "140px", placeholder: "0" },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(240px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.step || "").trim()) e.step = "Required";
    if (!String(r.department || "").trim()) e.department = "Required";
    if (!String(r.proofType || "").trim()) e.proofType = "Required";
    if (!String(r.mandatory || "").trim()) e.mandatory = "Required";
    const d = Number(r.dueDays ?? 0);
    if (!Number.isFinite(d) || d < 0) e.dueDays = ">= 0";
    return e;
  };

  const derived = useMemo(() => {
    const total = steps.length;
    const mandatory = steps.filter((x) => String(x.mandatory || "").toLowerCase() === "yes").length;
    return { total, mandatory };
  }, [steps]);

  const submitForm = () => {
    const code = String(form.formalityCode || "").trim();
    const name = String(form.formalityName || "").trim();

    if (!code || !name) {
      toast.error("Formality Code and Formality Name are required.");
      return;
    }

    if (!steps.length) {
      toast.error("Add at least 1 formality step.");
      return;
    }

    if (steps.some((x) => Object.keys(validateRow(x)).length)) {
      toast.error("Fix formality step rows.");
      return;
    }

    const payload = {
      ...form,
      steps: steps.map((r, i) => ({ sno: i + 1, ...r })),
      totalSteps: derived.total,
      mandatorySteps: derived.mandatory,
    };

    // console.log("Submitting joining formalities:", payload, "action:", action);
    toast.success(action === "new" || action === "clone" ? "Formality saved." : "Formality updated.");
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
            title="Formality Steps"
            subtitle="Day-1 and early days formalities. Assign ownership + proof type."
            columns={cols}
            rows={steps}
            onChange={setSteps}
            createEmptyRow={() => ({ step: "", department: "HR", proofType: "Task", mandatory: "yes", dueDays: 0, remarks: "" })}
            validateRow={validateRow}
            maxRows={200}
            showSno
            footerRight={
              <div className="text-xs text-muted-foreground flex items-center gap-3">
                <span>
                  Total: <span className="text-foreground font-medium">{derived.total}</span>
                </span>
                <span>
                  Mandatory: <span className="text-foreground font-medium">{derived.mandatory}</span>
                </span>
              </div>
            }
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

(JoiningFormalitiesForm as any).formMeta = formMeta;
