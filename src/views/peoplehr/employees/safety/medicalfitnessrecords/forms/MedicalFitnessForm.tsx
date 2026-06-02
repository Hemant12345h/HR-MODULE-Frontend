// peoplehr/employees/safety/medicalfitnessrecords/forms/MedicalFitnessForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import SmartSelect from "@/compos/other/SmartSelect";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker from "@/compos/other/SmartDatePicker";
import { FileText } from "lucide-react";

export const medicalFitnessFormMeta = {
  title: "Medical Fitness Record",
  subtitle: "Create / edit fitness record and attach certificate.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // new | edit | clone
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `mfr_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function DocPreview({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No certificate selected.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? <iframe src={u} className="w-full h-[80vh] border rounded-none" /> : <img src={u} className="max-w-full border rounded-none" />;
}

export default function MedicalFitnessForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<any>({
    recordNo: "",
    empCode: "",
    empName: "",
    department: "",
    location: "",

    examType: "ANNUAL",
    fitnessStatus: "FIT",
    examDate: "",
    validFrom: "",
    validTo: "",

    medicalCenter: "",
    doctor: "",
    certificateNo: "",

    remarks: "",
    docUrl: "",
  });

  const [docFile, setDocFile] = useState<File | null>(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState<string>("");
  const [openDoc, setOpenDoc] = useState(false);

  useEffect(() => {
    if (!onTitleChange) return;
    if (action === "new") onTitleChange("New Fitness Record", "Add exam + validity + attach certificate.");
    else if (action === "clone") onTitleChange("Clone Fitness Record", "Copy record and adjust dates/status.");
    else onTitleChange(medicalFitnessFormMeta.title, medicalFitnessFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const rec = String((row as any)?.recordNo || "");
    const cert = String((row as any)?.certificateNo || "");

    setForm({
      recordNo:
        action === "new"
          ? `MFR-${String(Math.floor(Math.random() * 90000) + 10000)}`
          : action === "clone" && rec
          ? `${rec}-COPY`
          : rec,

      empCode: String((row as any)?.empCode || ""),
      empName: String((row as any)?.empName || ""),
      department: String((row as any)?.department || ""),
      location: String((row as any)?.location || ""),

      examType: String((row as any)?.examType || "ANNUAL"),
      fitnessStatus: String((row as any)?.fitnessStatus || "FIT"),
      examDate: String((row as any)?.examDate || ""),
      validFrom: String((row as any)?.validFrom || ""),
      validTo: String((row as any)?.validTo || ""),

      medicalCenter: String((row as any)?.medicalCenter || ""),
      doctor: String((row as any)?.doctor || ""),
      certificateNo: action === "clone" && cert ? `${cert}-COPY` : cert,

      remarks: String((row as any)?.remarks || ""),
      docUrl: String((row as any)?.docUrl || ""),
    });
  }, [row, action]);

  useEffect(() => {
    if (!docFile) return;
    const url = URL.createObjectURL(docFile);
    setDocPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [docFile]);

  const employeeOptions = useMemo(
    () => [
      { label: "EMP-0102 • Meera Iyer", value: "EMP-0102|Meera Iyer|Operations|Mundra" },
      { label: "EMP-0219 • Amit Patel", value: "EMP-0219|Amit Patel|IT|Ahmedabad" },
      { label: "EMP-0077 • Rohit Verma", value: "EMP-0077|Rohit Verma|Security|Surat" },
    ],
    []
  );

  const examTypeOptions = useMemo(
    () => [
      { label: "Annual", value: "ANNUAL" },
      { label: "Pre Employment", value: "PRE_EMPLOYMENT" },
      { label: "Fitness To Work", value: "FIT_TO_WORK" },
      { label: "Offshore", value: "OFFSHORE" },
    ],
    []
  );

  const fitnessStatusOptions = useMemo(
    () => [
      { label: "Fit", value: "FIT" },
      { label: "Restricted", value: "RESTRICTED" },
      { label: "Unfit", value: "UNFIT" },
    ],
    []
  );

  const centerOptions = useMemo(
    () => [
      { label: "City Health Clinic", value: "City Health Clinic" },
      { label: "MedCare Diagnostics", value: "MedCare Diagnostics" },
      { label: "Prime Hospital", value: "Prime Hospital" },
    ],
    []
  );

  const doctorOptions = useMemo(
    () => [
      { label: "Dr. Shah", value: "Dr. Shah" },
      { label: "Dr. Mehta", value: "Dr. Mehta" },
      { label: "Dr. Kulkarni", value: "Dr. Kulkarni" },
    ],
    []
  );

  const submit = () => {
    const emp = String(form.empCode || "").trim();
    const ex = String(form.examDate || "").trim();
    const vt = String(form.validTo || "").trim();

    if (!emp) return toast.error("Employee is required.");
    if (!ex) return toast.error("Exam Date is required.");
    if (!vt) return toast.error("Valid To is required.");
    if (!String(form.examType || "").trim()) return toast.error("Exam Type is required.");
    if (!String(form.fitnessStatus || "").trim()) return toast.error("Fitness Status is required.");
    if (!String(form.certificateNo || "").trim()) return toast.error("Certificate No is required.");
    if (!docFile && !String(form.docUrl || "").trim()) return toast.error("Certificate upload is required.");

    const payload = {
      ...form,
      docFileName: docFile?.name || "",
      docPreview: docPreviewUrl || form.docUrl,
      _id: uid(),
    };

    toast.success(action === "edit" ? "Record updated." : "Record saved.");
  };

  const urlToShow = docPreviewUrl || String(form.docUrl || "");

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-4">
          {/* Top row */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Record No (Auto)</div>
              <input
                value={form.recordNo}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              />
            </div>

            <div className="col-span-12 md:col-span-6">
              <div className="text-[12px] text-muted-foreground mb-1">Employee (Searchable)</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect
                  type="single"
                  value={form.empCode ? `${form.empCode}|${form.empName}|${form.department}|${form.location}` : ""}
                  options={employeeOptions}
                  placeholder="Select employee..."
                  onChange={(v) => {
                    const raw = String(v || "");
                    const [code, name, dept, loc] = raw.split("|");
                    setForm((p: any) => ({
                      ...p,
                      empCode: code || "",
                      empName: name || "",
                      department: dept || "",
                      location: loc || "",
                    }));
                  }}
                />
              </div>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Location</div>
              <input
                value={form.location}
                onChange={(e) => setForm((p: any) => ({ ...p, location: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Mundra / Ahmedabad"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Exam Type</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect
                  type="single"
                  value={form.examType}
                  options={examTypeOptions}
                  placeholder="Select type"
                  onChange={(v) => setForm((p: any) => ({ ...p, examType: String(v || "") }))}
                />
              </div>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Fitness Status</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect
                  type="single"
                  value={form.fitnessStatus}
                  options={fitnessStatusOptions}
                  placeholder="Select status"
                  onChange={(v) => setForm((p: any) => ({ ...p, fitnessStatus: String(v || "") }))}
                />
              </div>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Exam Date</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartDatePicker
                  mode="single"
                  value={form.examDate}
                  placeholder="Select date"
                  onChange={(v) => setForm((p: any) => ({ ...p, examDate: String(v || "") }))}
                />
              </div>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Valid From</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartDatePicker
                  mode="single"
                  value={form.validFrom}
                  placeholder="Select date"
                  onChange={(v) => setForm((p: any) => ({ ...p, validFrom: String(v || "") }))}
                />
              </div>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Valid To</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartDatePicker
                  mode="single"
                  value={form.validTo}
                  placeholder="Select date"
                  onChange={(v) => setForm((p: any) => ({ ...p, validTo: String(v || "") }))}
                />
              </div>
            </div>
          </div>

          {/* Center / Certificate */}
          <div className="border-t pt-4">
            <div className="text-[13px] font-semibold mb-2">Medical Center & Certificate</div>

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Medical Center</div>
                <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                  <SmartSelect
                    type="combo"
                    value={form.medicalCenter}
                    options={centerOptions}
                    placeholder="Select / type center..."
                    onAdd={(label) => setForm((p: any) => ({ ...p, medicalCenter: label }))}
                    onChange={(v) => setForm((p: any) => ({ ...p, medicalCenter: String(v || "") }))}
                  />
                </div>
              </div>

              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Doctor</div>
                <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                  <SmartSelect
                    type="combo"
                    value={form.doctor}
                    options={doctorOptions}
                    placeholder="Select / type doctor..."
                    onAdd={(label) => setForm((p: any) => ({ ...p, doctor: label }))}
                    onChange={(v) => setForm((p: any) => ({ ...p, doctor: String(v || "") }))}
                  />
                </div>
              </div>

              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Certificate No</div>
                <input
                  value={form.certificateNo}
                  onChange={(e) => setForm((p: any) => ({ ...p, certificateNo: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                  placeholder="MFR-YYYY-NNN"
                />
              </div>

              <div className="col-span-12 md:col-span-8">
                <div className="text-[12px] text-muted-foreground mb-1">Certificate Upload (PDF/Image)</div>
                <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))] flex items-center justify-between gap-2">
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="text-[12px]"
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  />
                  <div className="text-[12px] text-muted-foreground truncate">
                    {docFile?.name || (form.docUrl ? String(form.docUrl) : "No file")}
                  </div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-4 flex items-end justify-end gap-2">
                <Button
                  variant="outline"
                  className="rounded-none h-9 text-[12px]"
                  onClick={() => setOpenDoc(true)}
                  type="button"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Certificate
                </Button>
              </div>

              <div className="col-span-12">
                <div className="text-[12px] text-muted-foreground mb-1">Remarks</div>
                <textarea
                  value={form.remarks}
                  onChange={(e) => setForm((p: any) => ({ ...p, remarks: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[90px]"
                  placeholder="Optional notes / restrictions / follow-up..."
                />
              </div>
            </div>
          </div>

          {/* footer */}
          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submit}>
              Save
            </Button>
          </div>
        </div>
      </div>

      <SmartDrawer
        open={openDoc}
        onOpenChange={setOpenDoc}
        title="Fitness Certificate"
        subtitle={form.certificateNo ? `Certificate: ${form.certificateNo}` : "Preview"}
        width={980}
      >
        <DocPreview url={urlToShow} />
      </SmartDrawer>
    </div>
  );
}

(MedicalFitnessForm as any).formMeta = medicalFitnessFormMeta;
