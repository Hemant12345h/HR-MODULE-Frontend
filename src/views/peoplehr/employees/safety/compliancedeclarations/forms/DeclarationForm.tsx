// peoplehr/employees/safety/compliancedeclarations/forms/DeclarationForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import SmartSelect from "@/compos/other/SmartSelect";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker from "@/compos/other/SmartDatePicker";
import SmartAccordion, { type SmartAccordionItem } from "@/compos/other/SmartAccordion";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export const declarationFormMeta = {
  title: "Compliance Declaration",
  subtitle: "Create / edit employee compliance declaration with validity and signature.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // new | edit | clone
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function makeCode() {
  const yyyy = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 9000) + 1000);
  return `CD-${yyyy}-${n}`;
}

function DocPreview({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No attachment selected.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? <iframe src={u} className="w-full h-[80vh] border rounded-none" /> : <img src={u} className="max-w-full border rounded-none" />;
}

export default function DeclarationForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<any>({
    declCode: "",
    declType: "PPE_COMPLIANCE",
    policyName: "",
    status: "ACTIVE",

    employeeCode: "",
    employeeName: "",
    businessUnit: "Mundra BU",
    department: "",
    location: "",

    issuedDate: "",
    acceptedDate: "",
    validFrom: "",
    validTo: "",

    signed: "yes",
    signMethod: "Digital",
    remarks: "",

    attachmentUrl: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [openDoc, setOpenDoc] = useState(false);

  useEffect(() => {
    if (!onTitleChange) return;
    if (action === "new") onTitleChange("New Declaration", "Create a new compliance declaration for an employee.");
    else if (action === "clone") onTitleChange("Clone Declaration", "Copy details and adjust before saving.");
    else onTitleChange(declarationFormMeta.title, declarationFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = String((row as any)?.declCode || "");
    setForm((p: any) => ({
      ...p,
      declCode: action === "new" ? makeCode() : action === "clone" && baseCode ? `${baseCode}-COPY` : baseCode,
      declType: String((row as any)?.declType || "PPE_COMPLIANCE"),
      policyName: String((row as any)?.policyName || ""),
      status: String((row as any)?.status || "ACTIVE"),

      employeeCode: String((row as any)?.employeeCode || ""),
      employeeName: String((row as any)?.employeeName || ""),
      businessUnit: String((row as any)?.businessUnit || "Mundra BU"),
      department: String((row as any)?.department || ""),
      location: String((row as any)?.location || ""),

      issuedDate: String((row as any)?.issuedDate || ""),
      acceptedDate: String((row as any)?.acceptedDate || ""),
      validFrom: String((row as any)?.validFrom || ""),
      validTo: String((row as any)?.validTo || ""),

      signed: String((row as any)?.signed || "yes"),
      signMethod: String((row as any)?.signMethod || "Digital"),
      remarks: String((row as any)?.remarks || (row as any)?.notes || ""),

      attachmentUrl: String((row as any)?.attachmentUrl || ""),
    }));
  }, [row, action]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const typeOptions = useMemo(
    () => [
      { label: "PPE Compliance", value: "PPE_COMPLIANCE" },
      { label: "Drug & Alcohol", value: "DRUG_ALCOHOL" },
      { label: "Conflict of Interest", value: "CONFLICT_OF_INTEREST" },
      { label: "Safety Training", value: "SAFETY_TRAINING" },
    ],
    []
  );

  const buOptions = useMemo(
    () => [
      { label: "Mundra BU", value: "Mundra BU" },
      { label: "Ahmedabad BU", value: "Ahmedabad BU" },
      { label: "Surat BU", value: "Surat BU" },
    ],
    []
  );

  const signMethodOptions = useMemo(
    () => [
      { label: "Digital", value: "Digital" },
      { label: "Manual", value: "Manual" },
      { label: "OTP", value: "OTP" },
    ],
    []
  );

  const docToShow = fileUrl || String(form.attachmentUrl || "");

  const save = () => {
    if (!String(form.policyName || "").trim()) return toast.error("Policy name is required.");
    if (!String(form.employeeName || "").trim()) return toast.error("Employee name is required.");
    if (!String(form.employeeCode || "").trim()) return toast.error("Employee code is required.");
    if (!String(form.validFrom || "").trim()) return toast.error("Valid From is required.");
    if (!String(form.validTo || "").trim()) return toast.error("Valid To is required.");

    const payload = {
      ...form,
      attachmentFileName: file?.name || "",
      attachmentPreview: docToShow,
    };

    toast.success(action === "edit" ? "Declaration updated." : "Declaration saved.");
  };

  const items: SmartAccordionItem[] = [
    {
      id: "basic",
      header: <div className="text-[12px] font-semibold">Basic</div>,
      content: (
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Declaration Code</div>
            <input value={form.declCode} readOnly className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]" />
          </div>

          <div className="col-span-12 md:col-span-4">
            <div className="text-[12px] text-muted-foreground mb-1">Type</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
              <SmartSelect
                type="single"
                value={form.declType}
                options={typeOptions}
                placeholder="Select type"
                onChange={(v) => setForm((p: any) => ({ ...p, declType: String(v || "") }))}
              />
            </div>
          </div>

          <div className="col-span-12 md:col-span-5">
            <div className="text-[12px] text-muted-foreground mb-1">Policy Name</div>
            <input
              value={form.policyName}
              onChange={(e) => setForm((p: any) => ({ ...p, policyName: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              placeholder="Policy / Declaration title"
            />
          </div>

          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Status</div>
            <select
              value={form.status}
              onChange={(e) => setForm((p: any) => ({ ...p, status: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="EXPIRED">EXPIRED</option>
              <option value="REVOKED">REVOKED</option>
            </select>
          </div>

          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Employee Code</div>
            <input
              value={form.employeeCode}
              onChange={(e) => setForm((p: any) => ({ ...p, employeeCode: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              placeholder="EMP-xxxx"
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <div className="text-[12px] text-muted-foreground mb-1">Employee Name</div>
            <input
              value={form.employeeName}
              onChange={(e) => setForm((p: any) => ({ ...p, employeeName: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              placeholder="Employee full name"
            />
          </div>

          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Business Unit</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
              <SmartSelect
                type="single"
                value={form.businessUnit}
                options={buOptions}
                placeholder="Select BU"
                onChange={(v) => setForm((p: any) => ({ ...p, businessUnit: String(v || "") }))}
              />
            </div>
          </div>

          <div className="col-span-12 md:col-span-4">
            <div className="text-[12px] text-muted-foreground mb-1">Department</div>
            <input
              value={form.department}
              onChange={(e) => setForm((p: any) => ({ ...p, department: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              placeholder="Operations / HR"
            />
          </div>

          <div className="col-span-12 md:col-span-4">
            <div className="text-[12px] text-muted-foreground mb-1">Location</div>
            <input
              value={form.location}
              onChange={(e) => setForm((p: any) => ({ ...p, location: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              placeholder="City / Plant / Site"
            />
          </div>
        </div>
      ),
    },
    {
      id: "dates",
      header: <div className="text-[12px] font-semibold">Dates & Validity</div>,
      content: (
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Issued Date</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
              <SmartDatePicker mode="single" value={form.issuedDate} placeholder="Select date" onChange={(v) => setForm((p: any) => ({ ...p, issuedDate: String(v || "") }))} />
            </div>
          </div>

          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Accepted Date</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
              <SmartDatePicker mode="single" value={form.acceptedDate} placeholder="Select date" onChange={(v) => setForm((p: any) => ({ ...p, acceptedDate: String(v || "") }))} />
            </div>
          </div>

          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Valid From</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
              <SmartDatePicker mode="single" value={form.validFrom} placeholder="Select date" onChange={(v) => setForm((p: any) => ({ ...p, validFrom: String(v || "") }))} />
            </div>
          </div>

          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Valid To</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
              <SmartDatePicker mode="single" value={form.validTo} placeholder="Select date" onChange={(v) => setForm((p: any) => ({ ...p, validTo: String(v || "") }))} />
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "signature",
      header: <div className="text-[12px] font-semibold">Signature & Attachment</div>,
      content: (
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-3">
            <div className="text-[12px] text-muted-foreground mb-1">Signed</div>
            <select
              value={form.signed}
              onChange={(e) => setForm((p: any) => ({ ...p, signed: e.target.value }))}
              className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>

          <div className="col-span-12 md:col-span-4">
            <div className="text-[12px] text-muted-foreground mb-1">Sign Method</div>
            <div className={cn("border px-2 py-2 rounded-none bg-[hsl(var(--background))]", form.signed !== "yes" && "opacity-60")}>
              <SmartSelect
                type="single"
                value={form.signMethod}
                options={signMethodOptions}
                placeholder="Select method"
                onChange={(v) => setForm((p: any) => ({ ...p, signMethod: String(v || "") }))}
                disabled={form.signed !== "yes"}
              />
            </div>
          </div>

          <div className="col-span-12 md:col-span-5">
            <div className="text-[12px] text-muted-foreground mb-1">Attachment (PDF/Image)</div>
            <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))] flex items-center justify-between gap-2">
              <input type="file" accept=".pdf,image/*" className="text-[12px]" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <div className="text-[12px] text-muted-foreground truncate">
                {file?.name || (form.attachmentUrl ? String(form.attachmentUrl) : "No file")}
              </div>
              <Button variant="outline" className="rounded-none h-8 text-[12px]" type="button" onClick={() => setOpenDoc(true)}>
                <FileText className="w-4 h-4 mr-2" />
                View
              </Button>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "notes",
      header: <div className="text-[12px] font-semibold">Remarks</div>,
      content: (
        <div>
          <div className="text-[12px] text-muted-foreground mb-1">Remarks / Notes</div>
          <textarea
            value={form.remarks}
            onChange={(e) => setForm((p: any) => ({ ...p, remarks: e.target.value }))}
            className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[90px]"
            placeholder="Optional remarks"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-4">
          <SmartAccordion items={items} mode="multiple" defaultOpenIds={["basic", "dates"]} />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={save}>
              Save
            </Button>
          </div>
        </div>
      </div>

      <SmartDrawer
        open={openDoc}
        onOpenChange={setOpenDoc}
        title="Attachment Preview"
        subtitle={form.declCode ? `Declaration: ${String(form.declCode)}` : "Preview"}
        width={980}
      >
        <DocPreview url={docToShow} />
      </SmartDrawer>
    </div>
  );
}

(DeclarationForm as any).formMeta = declarationFormMeta;
