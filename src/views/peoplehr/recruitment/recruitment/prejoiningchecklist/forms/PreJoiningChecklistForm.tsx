// peoplehr/recruitment/recruitment/prejoiningchecklist/PreJoiningChecklistForm.tsx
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
  title: "Pre-Joining Checklist",
  subtitle: "Define checklist items used for document collection before joining date.",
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

export default function PreJoiningChecklistForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [items, setItems] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Checklist", "Create a checklist template for pre-joining tasks.");
    else if (action === "clone") onTitleChange("Clone Checklist", "Copy checklist and adjust items.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.checklistCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      checklistCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.checklistCode as FieldValue) ?? "",
      checklistName: (row?.checklistName as FieldValue) ?? "",
      category: (row?.category as FieldValue) ?? "General",

      isDefault: (row?.isDefault as FieldValue) ?? "no",
      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",

      owner: (row?.owner as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existing = (row as any)?.items as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      setItems(
        existing.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          item: x?.item || "",
          category: x?.category || "Document",
          mandatory: x?.mandatory ?? "yes",
          dueDays: x?.dueDays ?? 0,
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setItems([
        { _id: uid(), item: "Aadhaar Card Copy", category: "Document", mandatory: "yes", dueDays: 0, remarks: "" },
        { _id: uid(), item: "PAN Card Copy", category: "Document", mandatory: "yes", dueDays: 0, remarks: "" },
        { _id: uid(), item: "Education Certificates", category: "Document", mandatory: "yes", dueDays: 3, remarks: "" },
        { _id: uid(), item: "Bank Account Details", category: "Payroll", mandatory: "yes", dueDays: 2, remarks: "" },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Checklist Header", name: "h1", col: 12 },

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
      { name: "checklistCode", label: "Checklist Code", type: "text", col: 2, value: form.checklistCode ?? "", required: true, placeholder: "PJC-0012" },
      { name: "checklistName", label: "Checklist Name", type: "text", col: 5, value: form.checklistName ?? "", required: true, placeholder: "Corporate – Standard Joiner" },

      { type: "header", label: "Rules", name: "h2", col: 12 },

      {
        name: "category",
        label: "Checklist Category",
        type: "select",
        col: 3,
        value: form.category ?? "General",
        options: [
          { label: "General", value: "General" },
          { label: "Operations", value: "Operations" },
          { label: "Interns", value: "Interns" },
          { label: "Contract", value: "Contract" },
          { label: "Security", value: "Security" },
        ],
      },
      {
        name: "isDefault",
        label: "Default Checklist",
        type: "select",
        col: 2,
        value: form.isDefault ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      { name: "effectiveFrom", label: "Effective From", type: "text", col: 3, value: form.effectiveFrom ?? "2025-01-01", placeholder: "YYYY-MM-DD" },
      { name: "owner", label: "Owner", type: "text", col: 4, value: form.owner ?? "", placeholder: "HR Ops / Recruiter" },

      { type: "header", label: "Notes", name: "h3", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Internal notes / usage guidance." },
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "item", label: "Checklist Item", type: "text", required: true, grid: "minmax(320px,1fr)", placeholder: "Aadhaar / PAN / Medical / NDA..." },
      {
        key: "category",
        label: "Category",
        type: "select",
        required: true,
        grid: "180px",
        options: [
          { label: "Document", value: "Document" },
          { label: "Payroll", value: "Payroll" },
          { label: "Compliance", value: "Compliance" },
          { label: "IT Access", value: "IT Access" },
          { label: "Security", value: "Security" },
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
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(260px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.item || "").trim()) e.item = "Required";
    if (!String(r.category || "").trim()) e.category = "Required";
    if (!String(r.mandatory || "").trim()) e.mandatory = "Required";
    const d = Number(r.dueDays ?? 0);
    if (!Number.isFinite(d) || d < 0) e.dueDays = ">= 0";
    return e;
  };

  const derived = useMemo(() => {
    const total = items.length;
    const mandatory = items.filter((x) => String(x.mandatory || "").toLowerCase() === "yes").length;
    return { total, mandatory };
  }, [items]);

  const submitForm = () => {
    const code = String(form.checklistCode || "").trim();
    const name = String(form.checklistName || "").trim();

    if (!code || !name) {
      toast.error("Checklist Code and Checklist Name are required.");
      return;
    }

    if (!items.length) {
      toast.error("Add at least 1 checklist item.");
      return;
    }

    if (items.some((x) => Object.keys(validateRow(x)).length)) {
      toast.error("Fix checklist item rows.");
      return;
    }

    const payload = {
      ...form,
      items: items.map((r, i) => ({ sno: i + 1, ...r })),
      totalItems: derived.total,
      mandatoryItems: derived.mandatory,
    };

    toast.success(action === "new" || action === "clone" ? "Checklist saved." : "Checklist updated.");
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
            title="Checklist Items"
            subtitle="Used during offer acceptance & pre-joining. Keep mandatory items minimal but complete."
            columns={cols}
            rows={items}
            onChange={setItems}
            createEmptyRow={() => ({ item: "", category: "Document", mandatory: "yes", dueDays: 0, remarks: "" })}
            validateRow={validateRow}
            maxRows={100}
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

(PreJoiningChecklistForm as any).formMeta = formMeta;
