// peoplehr/employees/assets/assetallotment/forms/AssetAllotmentForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AssetLineTable, { type AssetLine, ASSET_MASTER } from "./AssetLineTable";
import AssetDocsUploader, { type AssetDocRow } from "./AssetDocsUploader";
import SmartDrawer from "@/compos/other/SmartDrawer";
import PdfViewer from "@/compos/other/PdfViewer";
import AssetAllotmentAckPdf from "./AssetAllotmentAckPdf";

export const formMeta = {
  title: "Asset Allotment",
  subtitle: "Issue/return assets and capture signed acknowledgement.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit" | "return"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

const EMPLOYEES = [
  { label: "Aarav Shah (EMP-00012)", value: "EMP-00012|Aarav Shah|Corporate|Finance|Ahmedabad" },
  { label: "Meera Iyer (EMP-00107)", value: "EMP-00107|Meera Iyer|Operations|Safety|Mundra" },
  { label: "Rohit Verma (EMP-00044)", value: "EMP-00044|Rohit Verma|Manufacturing|Production|Surat" },
];

const APPROVERS = [
  { label: "— Select —", value: "" },
  { label: "IT Manager", value: "IT Manager" },
  { label: "Admin Head", value: "Admin Head" },
  { label: "HR Manager", value: "HR Manager" },
  { label: "Finance Controller", value: "Finance Controller" },
];

export default function AssetAllotmentForm({ row, action, onClose, onTitleChange }: Props) {
  const isReturn = action === "return";

  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [lines, setLines] = useState<AssetLine[]>([]);
  const [docs, setDocs] = useState<AssetDocRow[]>([]);

  // Print drawer
  const [printOpen, setPrintOpen] = useState(false);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Asset Allotment", "Issue assets + print acknowledgement for signature.");
    else if (action === "return") onTitleChange("Return / Close", "Mark return condition and close the allotment.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? (isReturn ? "returned" : "active"),

      // ✅ auto number => read-only
      allotmentNo: (row?.allotmentNo as FieldValue) ?? "AUTO",

      issueDate: (row?.issueDate as FieldValue) ?? "2025-12-01",
      dueDate: (row?.dueDate as FieldValue) ?? "",
      returnDate: (row?.returnDate as FieldValue) ?? "",

      // ✅ only employee selection active, others readonly
      employeePick:
        row?.employeeCode && row?.employeeName
          ? `${row.employeeCode}|${row.employeeName}|${row.businessUnit || ""}|${row.department || ""}|${row.location || ""}`
          : EMPLOYEES[0]?.value,

      issuedBy: (row?.issuedBy as FieldValue) ?? "IT Helpdesk",

      // ✅ Approved By dropdown
      approvedBy: ((row as any)?.approvedBy as FieldValue) ?? "",

      remarks: (row?.notes as FieldValue) ?? "",
    };
    setForm(initial);

    // lines
    const existingAssets = (row as any)?.assets as any[] | undefined;
    if (Array.isArray(existingAssets) && existingAssets.length) {
      setLines(
        existingAssets.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          assetTag: String(x?.assetTag || ""),
          assetName: String(x?.assetName || ""),
          category: String(x?.category || ""),
          serialNo: String(x?.serialNo || ""),
          conditionOnIssue: String(x?.conditionOnIssue || "Good"),
          issuedOn: String(x?.issuedOn || String(initial.issueDate || "")),
          expectedReturn: String(x?.expectedReturn || String(initial.dueDate || "")),
          returnedOn: String(x?.returnedOn || ""),
          conditionOnReturn: String(x?.conditionOnReturn || ""),
          remarks: String(x?.remarks || ""),
        }))
      );
    } else {
      // default 1 line
      const m = ASSET_MASTER[0];
      setLines([
        {
          _id: uid(),
          assetTag: m.tag,
          assetName: m.name,
          category: m.category,
          serialNo: m.serialNo,
          conditionOnIssue: "Good",
          issuedOn: String(initial.issueDate || ""),
          expectedReturn: String(initial.dueDate || ""),
          returnedOn: "",
          conditionOnReturn: "",
          remarks: "",
        },
      ]);
    }

    // docs
    const existingDocs = (row as any)?.docs as any[] | undefined;
    if (Array.isArray(existingDocs) && existingDocs.length) {
      setDocs(
        existingDocs.map((d, i) => ({
          id: d?.id || `${uid()}_${i}`,
          docType: String(d?.docType || "Asset Acknowledgement"),
          folioNo: String(d?.folioNo || ""),
          fileName: String(d?.fileName || ""),
          fileUrl: String(d?.fileUrl || ""),
          uploadedOn: String(d?.uploadedOn || ""),
          remarks: String(d?.remarks || ""),
        }))
      );
    } else {
      setDocs([]);
    }
  }, [row, isReturn]);

  const picked = useMemo(() => {
    const v = String(form.employeePick || "");
    const [empCode, empName, bu, dept, loc] = v.split("|");
    return {
      empCode: empCode || "",
      empName: empName || "",
      businessUnit: bu || "",
      department: dept || "",
      location: loc || "",
    };
  }, [form.employeePick]);

  // ✅ TS FIX: force DynamicField typing using a helper
  const f = <T extends DynamicField>(x: T) => x;

  const fields = useMemo<DynamicField[]>(() => {
    const arr: DynamicField[] = [];

    arr.push(
      f({ type: "header", label: "Allotment", name: "h1", col: 12 }),

      f({
        name: "status",
        label: "Status",
        type: "select",
        col: 2,
        value: form.status ?? (isReturn ? "returned" : "active"),
        options: [
          { label: "Active", value: "active" },
          { label: "Returned", value: "returned" },
          { label: "Lost", value: "lost" },
          { label: "Damaged", value: "damaged" },
        ],
      }),

      // ✅ read-only auto no
      f({
        name: "allotmentNo",
        label: "Allotment No",
        type: "text",
        col: 3,
        value: form.allotmentNo ?? "AUTO",
        disabled: true,
        placeholder: "Auto",
      }),

      f({
        name: "issueDate",
        label: "Issue Date",
        type: "date",
        col: 3,
        value: form.issueDate ?? "2025-12-01",
        required: true,
      }),

      f({
        name: "dueDate",
        label: "Expected Return",
        type: "date",
        col: 3,
        value: form.dueDate ?? "",
      })
    );

    if (isReturn) {
      arr.push(
        f({
          name: "returnDate",
          label: "Return Date",
          type: "date",
          col: 3,
          value: form.returnDate ?? "",
        })
      );
    }

    arr.push(
      f({ type: "header", label: "Employee (only name selectable)", name: "h2", col: 12 }),

      // ✅ only this is active
      f({
        name: "employeePick",
        label: "Employee",
        type: "select",
        col: 6,
        value: form.employeePick ?? EMPLOYEES[0]?.value,
        options: EMPLOYEES.map((e) => ({ label: e.label, value: e.value })),
      }),

      // readonly derived
      f({ name: "empCode", label: "Employee Code", type: "text", col: 3, value: picked.empCode, disabled: true }),
      f({ name: "empName", label: "Employee Name", type: "text", col: 3, value: picked.empName, disabled: true }),
      f({ name: "businessUnit", label: "Business Unit", type: "text", col: 3, value: picked.businessUnit, disabled: true }),
      f({ name: "department", label: "Department", type: "text", col: 3, value: picked.department, disabled: true }),
      f({ name: "location", label: "Location", type: "text", col: 3, value: picked.location, disabled: true }),

      f({ name: "issuedBy", label: "Issued By", type: "text", col: 3, value: form.issuedBy ?? "IT Helpdesk", required: true }),

      // ✅ approver dropdown
      f({
        name: "approvedBy",
        label: "Approved By",
        type: "select",
        col: 3,
        value: form.approvedBy ?? "",
        options: APPROVERS,
        required: true,
      }),

      f({ type: "header", label: "Notes", name: "h3", col: 12 }),
      f({
        name: "remarks",
        label: "Remarks",
        type: "textarea",
        col: 12,
        value: form.remarks ?? "",
        placeholder: "Optional",
      })
    );

    return arr;
  }, [form, picked, isReturn]);

  const validate = () => {
    if (!picked.empCode) return "Select employee.";
    if (!String(form.approvedBy || "").trim()) return "Approved By is required.";
    if (!String(form.issueDate || "").trim()) return "Issue Date is required.";

    if (!lines.length) return "Add at least 1 asset line.";
    if (lines.some((x) => !String(x.assetTag || "").trim())) return "Asset Tag is required in all rows.";

    // ✅ docs: folio mandatory when a doc row exists
    if (docs.some((d) => !String(d.folioNo || "").trim())) return "Folio No is required in documents.";
    return "";
  };

  const submit = () => {
    const err = validate();
    if (err) return toast.error(err);

    const payload = {
      ...form,
      employeeCode: picked.empCode,
      employeeName: picked.empName,
      businessUnit: picked.businessUnit,
      department: picked.department,
      location: picked.location,
      assets: lines.map((x, i) => ({ sno: i + 1, ...x })),
      docs,
      action,
    };

    toast.success(action === "return" ? "Allotment closed." : action === "edit" ? "Allotment updated." : "Allotment saved.");
    onClose?.();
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

          {/* ✅ custom asset table (search tag + auto fill + name disabled) */}
          <AssetLineTable
            mode={isReturn ? "return" : "issue"}
            issueDate={String(form.issueDate || "")}
            dueDate={String(form.dueDate || "")}
            rows={lines}
            onChange={setLines}
          />

          {/* ✅ docs with folioNo */}
          <AssetDocsUploader value={docs} onChange={setDocs} readOnly={false} />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => setPrintOpen(true)}>
              Print Acknowledgement
            </Button>

            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>

            <Button className="rounded-none" onClick={submit}>
              {isReturn ? "Close Allotment" : "Save"}
            </Button>
          </div>
        </div>
      </div>

      {/* ✅ Print PDF drawer */}
      <SmartDrawer
        open={printOpen}
        onOpenChange={setPrintOpen}
        title="Asset Handover / Takeover Acknowledgement"
        subtitle="Print → ink sign → scan upload → update folio no"
        width={980}
      >
        <PdfViewer title={`Asset_Allotment_${String(form.allotmentNo || "AUTO")}`} onClose={() => setPrintOpen(false)}>
          <AssetAllotmentAckPdf
            header={{
              allotmentNo: String(form.allotmentNo || "AUTO"),
              issueDate: String(form.issueDate || ""),
              dueDate: String(form.dueDate || ""),
              status: String(form.status || ""),
              approvedBy: String(form.approvedBy || ""),
              issuedBy: String(form.issuedBy || ""),
              employeeCode: picked.empCode,
              employeeName: picked.empName,
              businessUnit: picked.businessUnit,
              department: picked.department,
              location: picked.location,
            }}
            assets={lines.map((x, i) => ({ sno: i + 1, ...x }))}
          />
        </PdfViewer>
      </SmartDrawer>
    </div>
  );
}

(AssetAllotmentForm as any).formMeta = formMeta;
