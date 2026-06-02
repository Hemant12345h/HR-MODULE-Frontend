// peoplehr/organization/policies/hrpolicymasters/HRPolicyMasterForm.tsx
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
  title: "HR Policy Master",
  subtitle: "Create policy headers, versioning, approvals and applicability rules.",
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

export default function HRPolicyMasterForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [versions, setVersions] = useState<AddRowRecord[]>([]);
  const [applicability, setApplicability] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New HR Policy", "Create a new HR policy master.");
    else if (action === "clone") onTitleChange("Clone HR Policy", "Copy an existing policy and publish a new version.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.policyCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      policyCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.policyCode as FieldValue) ?? "",
      policyName: (row?.policyName as FieldValue) ?? "",
      category: (row?.category as FieldValue) ?? "Leave & Attendance",
      visibility: (row?.visibility as FieldValue) ?? "Internal",

      owner: (row?.owner as FieldValue) ?? "HR Admin",
      approval: (row?.approval as FieldValue) ?? "Draft",
      defaultPolicy: (row?.defaultPolicy as FieldValue) ?? "no",

      effectiveFrom: (row?.effectiveFrom as FieldValue) ?? "2025-01-01",
      effectiveTo: (row?.effectiveTo as FieldValue) ?? "",
      tags: (row?.tags as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const rowVersions = (row as any)?.versions as any[] | undefined;
    const rowAppl = (row as any)?.applicability as any[] | undefined;

    if (Array.isArray(rowVersions) && rowVersions.length) {
      setVersions(
        rowVersions.map((v, i) => ({
          _id: v?._id || `${uid()}_${i}`,
          version: v?.version || "",
          publishedOn: v?.publishedOn || "",
          approvedBy: v?.approvedBy || "",
          attachment: v?.attachment || "",
        }))
      );
    } else {
      setVersions([{ _id: uid(), version: "v1.0", publishedOn: "2025-01-01", approvedBy: "—", attachment: "" }]);
    }

    if (Array.isArray(rowAppl) && rowAppl.length) {
      setApplicability(
        rowAppl.map((a, i) => ({
          _id: a?._id || `${uid()}_${i}`,
          scope: a?.scope || "All Employees",
          department: a?.department || "All",
          grade: a?.grade || "All",
          location: a?.location || "All",
          remarks: a?.remarks || "",
        }))
      );
    } else {
      setApplicability([{ _id: uid(), scope: "All Employees", department: "All", grade: "All", location: "All", remarks: "" }]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Policy Header", name: "h1", col: 12 },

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
        name: "policyCode",
        label: "Policy Code",
        type: "text",
        col: 2,
        value: form.policyCode ?? "",
        placeholder: "HR-LEAVE-001…",
        required: true,
      },
      {
        name: "policyName",
        label: "Policy Name",
        type: "text",
        col: 5,
        value: form.policyName ?? "",
        placeholder: "Leave Policy / Code of Conduct…",
        required: true,
      },

      { type: "header", label: "Classification", name: "h2", col: 12 },

      {
        name: "category",
        label: "Category",
        type: "select",
        col: 3,
        value: form.category ?? "Leave & Attendance",
        options: [
          { label: "Leave & Attendance", value: "Leave & Attendance" },
          { label: "Compliance", value: "Compliance" },
          { label: "Workplace", value: "Workplace" },
          { label: "Benefits", value: "Benefits" },
          { label: "Disciplinary", value: "Disciplinary" },
          { label: "Other", value: "Other" },
        ],
      },
      {
        name: "visibility",
        label: "Visibility",
        type: "select",
        col: 2,
        value: form.visibility ?? "Internal",
        options: [
          { label: "Internal", value: "Internal" },
          { label: "Public", value: "Public" },
          { label: "Confidential", value: "Confidential" },
        ],
      },
      {
        name: "defaultPolicy",
        label: "Default Policy",
        type: "select",
        col: 2,
        value: form.defaultPolicy ?? "no",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      {
        name: "approval",
        label: "Approval Status",
        type: "select",
        col: 3,
        value: form.approval ?? "Draft",
        options: [
          { label: "Draft", value: "Draft" },
          { label: "In Review", value: "In Review" },
          { label: "Approved", value: "Approved" },
          { label: "Archived", value: "Archived" },
        ],
      },

      { type: "header", label: "Dates & Notes", name: "h3", col: 12 },

      {
        name: "effectiveFrom",
        label: "Effective From",
        type: "text",
        col: 3,
        value: form.effectiveFrom ?? "2025-01-01",
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "effectiveTo",
        label: "Effective To",
        type: "text",
        col: 3,
        value: form.effectiveTo ?? "",
        placeholder: "YYYY-MM-DD (optional)",
      },
      { name: "owner", label: "Owner", type: "text", col: 3, value: form.owner ?? "HR Admin" },
      { name: "tags", label: "Tags", type: "text", col: 3, value: form.tags ?? "", placeholder: "comma separated" },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        col: 12,
        value: form.notes ?? "",
        placeholder: "Summary / key points / references.",
      },
    ];
  }, [form]);

  const versionCols: AddRowColumn[] = useMemo(
    () => [
      { key: "version", label: "Version", type: "text", required: true, grid: "140px", placeholder: "v1.0" },
      { key: "publishedOn", label: "Published On", type: "date", required: true, grid: "180px" },
      { key: "approvedBy", label: "Approved By", type: "text", grid: "minmax(220px,1fr)", placeholder: "HR Head" },
      { key: "attachment", label: "Attachment Ref", type: "text", grid: "minmax(260px,1fr)", placeholder: "file id / url" },
    ],
    []
  );

  const applCols: AddRowColumn[] = useMemo(
    () => [
      {
        key: "scope",
        label: "Scope",
        type: "select",
        required: true,
        grid: "minmax(220px,1fr)",
        options: [
          { label: "All Employees", value: "All Employees" },
          { label: "Confirmed Employees", value: "Confirmed Employees" },
          { label: "Probation", value: "Probation" },
          { label: "Contract", value: "Contract" },
          { label: "Interns", value: "Interns" },
        ],
      },
      { key: "department", label: "Department", type: "text", grid: "minmax(200px,1fr)", placeholder: "All / HR / IT" },
      { key: "grade", label: "Grade", type: "text", grid: "160px", placeholder: "All / G1 / G2" },
      { key: "location", label: "Location", type: "text", grid: "180px", placeholder: "All / India / UAE" },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(240px,1fr)", placeholder: "Optional note" },
    ],
    []
  );

  const validateVersion = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.version || "").trim()) e.version = "Version is required";
    if (!String(r.publishedOn || "").trim()) e.publishedOn = "Published On is required";
    return e;
  };

  const validateAppl = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.scope || "").trim()) e.scope = "Scope is required";
    return e;
  };

  const submitForm = () => {
    const code = String(form.policyCode || "").trim();
    const name = String(form.policyName || "").trim();
    if (!code || !name) {
      toast.error("Policy Code and Policy Name are required.");
      return;
    }

    if (!versions.length || versions.some((v) => Object.keys(validateVersion(v)).length)) {
      toast.error("Fix version rows (Version + Published On required).");
      return;
    }

    if (!applicability.length || applicability.some((a) => Object.keys(validateAppl(a)).length)) {
      toast.error("Fix applicability rows (Scope required).");
      return;
    }

    const payload = {
      ...form,
      versions: versions.map((v, i) => ({ sno: i + 1, ...v })),
      applicability: applicability.map((a, i) => ({ sno: i + 1, ...a })),
    };

    console.log("Submitting HR policy master:", payload, "action:", action);
    toast.success(action === "new" || action === "clone" ? "Policy saved." : "Policy updated.");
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
            title="Versions"
            subtitle="Maintain versions for audit and publishing."
            columns={versionCols}
            rows={versions}
            onChange={setVersions}
            createEmptyRow={() => ({
              version: "",
              publishedOn: "",
              approvedBy: "",
              attachment: "",
            })}
            validateRow={validateVersion}
            maxRows={50}
            showSno
          />

          <AddRowTablePro
            title="Applicability"
            subtitle="Define who this policy applies to (scope/department/grade/location)."
            columns={applCols}
            rows={applicability}
            onChange={setApplicability}
            createEmptyRow={() => ({
              scope: "All Employees",
              department: "All",
              grade: "All",
              location: "All",
              remarks: "",
            })}
            validateRow={validateAppl}
            maxRows={200}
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

(HRPolicyMasterForm as any).formMeta = formMeta;
