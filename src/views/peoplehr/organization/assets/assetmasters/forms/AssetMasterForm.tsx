// peoplehr/organization/assets/assetmasters/AssetMasterForm.tsx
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
  title: "Asset Master",
  subtitle: "Maintain asset master, accounting mapping and assignment rules.",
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

export default function AssetMasterForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [attributes, setAttributes] = useState<AddRowRecord[]>([]);
  const [documents, setDocuments] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Asset", "Create a new asset master.");
    else if (action === "clone") onTitleChange("Clone Asset", "Copy an existing asset and adjust code/name.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.assetCode as string) || "";

    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      assetCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.assetCode as FieldValue) ?? "",
      assetName: (row?.assetName as FieldValue) ?? "",
      category: (row?.category as FieldValue) ?? "IT Equipment",
      type: (row?.type as FieldValue) ?? "Movable",
      uom: (row?.uom as FieldValue) ?? "Nos",

      location: (row?.location as FieldValue) ?? "Hyderabad",
      custodian: (row?.custodian as FieldValue) ?? "IT Admin",

      valuation: (row?.valuation as FieldValue) ?? 0,
      depreciation: (row?.depreciation as FieldValue) ?? "SLM 3y",
      salvageValue: (row as any)?.salvageValue ?? 0,

      glAsset: (row as any)?.glAsset ?? "FA-1001",
      glDep: (row as any)?.glDep ?? "FA-DEP-2001",

      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const rowAttrs = (row as any)?.attributes as any[] | undefined;
    const rowDocs = (row as any)?.documents as any[] | undefined;

    if (Array.isArray(rowAttrs) && rowAttrs.length) {
      setAttributes(
        rowAttrs.map((a, i) => ({
          _id: a?._id || `${uid()}_${i}`,
          key: a?.key || "",
          value: a?.value || "",
          remarks: a?.remarks || "",
        }))
      );
    } else {
      setAttributes([
        { _id: uid(), key: "Brand", value: "Dell", remarks: "" },
        { _id: uid(), key: "Model", value: "Latitude", remarks: "" },
      ]);
    }

    if (Array.isArray(rowDocs) && rowDocs.length) {
      setDocuments(
        rowDocs.map((d, i) => ({
          _id: d?._id || `${uid()}_${i}`,
          docType: d?.docType || "",
          refNo: d?.refNo || "",
          fileRef: d?.fileRef || "",
          remarks: d?.remarks || "",
        }))
      );
    } else {
      setDocuments([{ _id: uid(), docType: "Warranty", refNo: "WR-001", fileRef: "", remarks: "" }]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Asset Header", name: "h1", col: 12 },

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
        name: "assetCode",
        label: "Asset Code",
        type: "text",
        col: 2,
        value: form.assetCode ?? "",
        placeholder: "AST-LAP-001…",
        required: true,
      },
      {
        name: "assetName",
        label: "Asset Name",
        type: "text",
        col: 5,
        value: form.assetName ?? "",
        placeholder: "Laptop – Dell Latitude",
        required: true,
      },

      { type: "header", label: "Classification", name: "h2", col: 12 },

      {
        name: "category",
        label: "Category",
        type: "select",
        col: 3,
        value: form.category ?? "IT Equipment",
        options: [
          { label: "IT Equipment", value: "IT Equipment" },
          { label: "Plant & Machinery", value: "Plant & Machinery" },
          { label: "Furniture", value: "Furniture" },
          { label: "Vehicles", value: "Vehicles" },
          { label: "Tools", value: "Tools" },
          { label: "Other", value: "Other" },
        ],
      },
      {
        name: "type",
        label: "Asset Type",
        type: "select",
        col: 2,
        value: form.type ?? "Movable",
        options: [
          { label: "Movable", value: "Movable" },
          { label: "Fixed", value: "Fixed" },
        ],
      },
      {
        name: "uom",
        label: "UOM",
        type: "text",
        col: 2,
        value: form.uom ?? "Nos",
        placeholder: "Nos, Set…",
      },
      {
        name: "location",
        label: "Default Location",
        type: "text",
        col: 2,
        value: form.location ?? "",
        placeholder: "Hyderabad / Plant-1",
      },
      {
        name: "custodian",
        label: "Default Custodian",
        type: "text",
        col: 3,
        value: form.custodian ?? "",
        placeholder: "IT Admin / Stores",
      },

      { type: "header", label: "Valuation & GL Mapping", name: "h3", col: 12 },

      { name: "valuation", label: "Valuation (₹)", type: "number", col: 3, value: form.valuation ?? 0 },
      { name: "salvageValue", label: "Salvage Value (₹)", type: "number", col: 3, value: (form as any).salvageValue ?? 0 },
      {
        name: "depreciation",
        label: "Depreciation",
        type: "select",
        col: 3,
        value: form.depreciation ?? "SLM 3y",
        options: [
          { label: "SLM 3y", value: "SLM 3y" },
          { label: "SLM 5y", value: "SLM 5y" },
          { label: "WDV 10%", value: "WDV 10%" },
          { label: "WDV 15%", value: "WDV 15%" },
          { label: "None", value: "None" },
        ],
      },
      { name: "glAsset", label: "GL Asset Account", type: "text", col: 3, value: (form as any).glAsset ?? "FA-1001" },
      { name: "glDep", label: "GL Depreciation Account", type: "text", col: 3, value: (form as any).glDep ?? "FA-DEP-2001" },

      { type: "header", label: "Notes", name: "h4", col: 12 },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Internal notes." },
    ];
  }, [form]);

  const attrCols = useMemo(
    () =>
      [
        { key: "key", label: "Attribute", type: "text", required: true, grid: "minmax(220px,1fr)", placeholder: "Brand / Model" },
        { key: "value", label: "Value", type: "text", required: true, grid: "minmax(260px,1fr)", placeholder: "Dell / Latitude" },
        { key: "remarks", label: "Remarks", type: "text", grid: "minmax(260px,1fr)", placeholder: "Optional" },
      ] as const,
    []
  );

  const docCols = useMemo(
    () =>
      [
        {
          key: "docType",
          label: "Doc Type",
          type: "select",
          required: true,
          grid: "200px",
          options: [
            { label: "Warranty", value: "Warranty" },
            { label: "Invoice", value: "Invoice" },
            { label: "AMC", value: "AMC" },
            { label: "Insurance", value: "Insurance" },
            { label: "Manual", value: "Manual" },
            { label: "Other", value: "Other" },
          ],
        },
        { key: "refNo", label: "Ref No", type: "text", required: true, grid: "220px", placeholder: "INV-123 / WR-001" },
        { key: "fileRef", label: "File Ref", type: "text", grid: "minmax(280px,1fr)", placeholder: "file id / url" },
        { key: "remarks", label: "Remarks", type: "text", grid: "minmax(260px,1fr)", placeholder: "Optional" },
      ] as const,
    []
  );

  const validateAttr = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.key || "").trim()) e.key = "Attribute is required";
    if (!String(r.value || "").trim()) e.value = "Value is required";
    return e;
  };

  const validateDoc = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.docType || "").trim()) e.docType = "Doc Type is required";
    if (!String(r.refNo || "").trim()) e.refNo = "Ref No is required";
    return e;
  };

  const submitForm = () => {
    const code = String(form.assetCode || "").trim();
    const name = String(form.assetName || "").trim();
    if (!code || !name) {
      toast.error("Asset Code and Asset Name are required.");
      return;
    }

    if (attributes.some((a) => Object.keys(validateAttr(a)).length)) {
      toast.error("Fix attributes table (Attribute + Value required).");
      return;
    }

    if (documents.some((d) => Object.keys(validateDoc(d)).length)) {
      toast.error("Fix documents table (Doc Type + Ref No required).");
      return;
    }

    const payload = {
      ...form,
      attributes: attributes.map((a, i) => ({ sno: i + 1, ...a })),
      documents: documents.map((d, i) => ({ sno: i + 1, ...d })),
    };

    toast.success(action === "new" || action === "clone" ? "Asset saved." : "Asset updated.");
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
            title="Attributes"
            subtitle="Key-value properties for catalog/search."
            columns={attrCols as any}
            rows={attributes}
            onChange={setAttributes}
            createEmptyRow={() => ({ key: "", value: "", remarks: "" })}
            validateRow={validateAttr}
            maxRows={100}
            showSno
          />

          <AddRowTablePro
            title="Documents"
            subtitle="References/attachments for audit."
            columns={docCols as any}
            rows={documents}
            onChange={setDocuments}
            createEmptyRow={() => ({ docType: "Warranty", refNo: "", fileRef: "", remarks: "" })}
            validateRow={validateDoc}
            maxRows={100}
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

(AssetMasterForm as any).formMeta = formMeta;
