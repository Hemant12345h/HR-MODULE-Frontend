// peoplehr/employees/safety/incidentsaccidents/forms/IncidentsForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import SmartSelect from "@/compos/other/SmartSelect";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartDatePicker from "@/compos/other/SmartDatePicker";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export const incidentsFormMeta = {
  title: "Incident / Accident",
  subtitle: "Create / edit incident with investigation and corrective actions.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // new | edit | clone
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `inc_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function DocPreview({ url }: { url: string }) {
  const u = String(url || "");
  if (!u) return <div className="text-[12px] text-muted-foreground">No attachment selected.</div>;
  const isPdf = u.toLowerCase().includes(".pdf");
  return isPdf ? <iframe src={u} className="w-full h-[80vh] border rounded-none" /> : <img src={u} className="max-w-full border rounded-none" />;
}

export default function IncidentsForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<any>({
    incidentCode: "",
    incidentTitle: "",
    businessUnit: "Mundra BU",
    department: "",
    location: "",
    incidentType: "INCIDENT",
    category: "HOUSEKEEPING",
    severity: "MEDIUM",
    status: "OPEN",

    incidentDate: "",
    incidentTime: "",
    reportedBy: "",
    injuredCount: 0,
    propertyDamage: "no",

    description: "",
    immediateAction: "",
    rootCause: "",
    correctiveAction: "",
    preventiveAction: "",
    closeDate: "",

    docUrl: "",
  });

  const [docFile, setDocFile] = useState<File | null>(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState<string>("");
  const [openDoc, setOpenDoc] = useState(false);

  useEffect(() => {
    if (!onTitleChange) return;
    if (action === "new") onTitleChange("New Incident", "Report a safety incident/accident and attach evidence.");
    else if (action === "clone") onTitleChange("Clone Incident", "Copy details and adjust before saving.");
    else onTitleChange(incidentsFormMeta.title, incidentsFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = String((row as any)?.incidentCode || "");
    setForm((p: any) => ({
      ...p,
      incidentCode:
        action === "new"
          ? `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`
          : action === "clone" && baseCode
          ? `${baseCode}-COPY`
          : baseCode,
      incidentTitle: String((row as any)?.incidentTitle || ""),
      businessUnit: String((row as any)?.businessUnit || "Mundra BU"),
      department: String((row as any)?.department || ""),
      location: String((row as any)?.location || ""),
      incidentType: String((row as any)?.incidentType || "INCIDENT"),
      category: String((row as any)?.category || "HOUSEKEEPING"),
      severity: String((row as any)?.severity || "MEDIUM"),
      status: String((row as any)?.status || "OPEN"),

      incidentDate: String((row as any)?.incidentDate || ""),
      incidentTime: String((row as any)?.incidentTime || ""),
      reportedBy: String((row as any)?.reportedBy || ""),
      injuredCount: Number((row as any)?.injuredCount || 0),
      propertyDamage: String((row as any)?.propertyDamage || "no"),

      description: String((row as any)?.description || (row as any)?.notes || ""),
      immediateAction: String((row as any)?.immediateAction || ""),
      rootCause: String((row as any)?.rootCause || ""),
      correctiveAction: String((row as any)?.correctiveAction || ""),
      preventiveAction: String((row as any)?.preventiveAction || ""),
      closeDate: String((row as any)?.closeDate || ""),

      docUrl: String((row as any)?.docUrl || ""),
      _id: (row as any)?._id || uid(),
    }));
  }, [row, action]);

  useEffect(() => {
    if (!docFile) return;
    const url = URL.createObjectURL(docFile);
    setDocPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [docFile]);

  const buOptions = useMemo(
    () => [
      { label: "Mundra BU", value: "Mundra BU" },
      { label: "Ahmedabad BU", value: "Ahmedabad BU" },
      { label: "Surat BU", value: "Surat BU" },
    ],
    []
  );

  const typeOptions = useMemo(
    () => [
      { label: "Incident", value: "INCIDENT" },
      { label: "Accident", value: "ACCIDENT" },
      { label: "Near Miss", value: "NEAR_MISS" },
      { label: "Unsafe Act", value: "UNSAFE_ACT" },
    ],
    []
  );

  const categoryOptions = useMemo(
    () => [
      { label: "Housekeeping", value: "HOUSEKEEPING" },
      { label: "Slip/Trip/Fall", value: "SLIP_TRIP_FALL" },
      { label: "Vehicle/Forklift", value: "VEHICLE" },
      { label: "Electrical", value: "ELECTRICAL" },
      { label: "Fire", value: "FIRE" },
      { label: "PPE", value: "PPE" },
    ],
    []
  );

  const severityOptions = useMemo(
    () => [
      { label: "Low", value: "LOW" },
      { label: "Medium", value: "MEDIUM" },
      { label: "High", value: "HIGH" },
      { label: "Critical", value: "CRITICAL" },
    ],
    []
  );

  const submit = () => {
    const code = String(form.incidentCode || "").trim();
    const title = String(form.incidentTitle || "").trim();

    if (!code) return toast.error("Incident Code is required.");
    if (!title) return toast.error("Incident Title is required.");
    if (!String(form.incidentDate || "").trim()) return toast.error("Incident Date is required.");
    if (!String(form.location || "").trim()) return toast.error("Location is required.");
    if (!String(form.reportedBy || "").trim()) return toast.error("Reported By is required.");

    // attachment optional (some incidents may not have)
    const payload = {
      ...form,
      docFileName: docFile?.name || "",
      docPreview: docPreviewUrl || form.docUrl,
    };

    toast.success(action === "edit" ? "Incident updated." : "Incident saved.");
  };

  const docToShow = docPreviewUrl || String(form.docUrl || "");

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-4">
          {/* top */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Incident Code (Auto)</div>
              <input value={form.incidentCode} readOnly className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]" />
            </div>

            <div className="col-span-12 md:col-span-6">
              <div className="text-[12px] text-muted-foreground mb-1">Incident Title</div>
              <input
                value={form.incidentTitle}
                onChange={(e) => setForm((p: any) => ({ ...p, incidentTitle: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Short title"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Status</div>
              <select
                value={form.status}
                onChange={(e) => setForm((p: any) => ({ ...p, status: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              >
                <option value="OPEN">OPEN</option>
                <option value="CLOSED">CLOSED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            <div className="col-span-12 md:col-span-4">
              <div className="text-[12px] text-muted-foreground mb-1">Business Unit</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect type="single" value={form.businessUnit} options={buOptions} placeholder="Select BU" onChange={(v) => setForm((p: any) => ({ ...p, businessUnit: String(v || "") }))} />
              </div>
            </div>

            <div className="col-span-12 md:col-span-4">
              <div className="text-[12px] text-muted-foreground mb-1">Department</div>
              <input
                value={form.department}
                onChange={(e) => setForm((p: any) => ({ ...p, department: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Operations / Warehouse"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <div className="text-[12px] text-muted-foreground mb-1">Location</div>
              <input
                value={form.location}
                onChange={(e) => setForm((p: any) => ({ ...p, location: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Mundra / Ahmedabad"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Incident Type</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect type="single" value={form.incidentType} options={typeOptions} placeholder="Type" onChange={(v) => setForm((p: any) => ({ ...p, incidentType: String(v || "") }))} />
              </div>
            </div>

            <div className="col-span-12 md:col-span-4">
              <div className="text-[12px] text-muted-foreground mb-1">Category</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect type="single" value={form.category} options={categoryOptions} placeholder="Category" onChange={(v) => setForm((p: any) => ({ ...p, category: String(v || "") }))} />
              </div>
            </div>

            <div className="col-span-12 md:col-span-2">
              <div className="text-[12px] text-muted-foreground mb-1">Severity</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartSelect type="single" value={form.severity} options={severityOptions} placeholder="Severity" onChange={(v) => setForm((p: any) => ({ ...p, severity: String(v || "") }))} />
              </div>
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Incident Date</div>
              <div className="border px-2 py-2 rounded-none bg-[hsl(var(--background))]">
                <SmartDatePicker mode="single" value={form.incidentDate} placeholder="Select date" onChange={(v) => setForm((p: any) => ({ ...p, incidentDate: String(v || "") }))} />
              </div>
            </div>

            <div className="col-span-12 md:col-span-2">
              <div className="text-[12px] text-muted-foreground mb-1">Time</div>
              <input
                value={form.incidentTime}
                onChange={(e) => setForm((p: any) => ({ ...p, incidentTime: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="HH:MM"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-[12px] text-muted-foreground mb-1">Reported By</div>
              <input
                value={form.reportedBy}
                onChange={(e) => setForm((p: any) => ({ ...p, reportedBy: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                placeholder="Employee name"
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <div className="text-[12px] text-muted-foreground mb-1">Injured Count</div>
              <input
                type="number"
                value={form.injuredCount}
                onChange={(e) => setForm((p: any) => ({ ...p, injuredCount: Number(e.target.value || 0) }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
                min={0}
              />
            </div>

            <div className="col-span-12 md:col-span-2">
              <div className="text-[12px] text-muted-foreground mb-1">Property Damage</div>
              <select
                value={form.propertyDamage}
                onChange={(e) => setForm((p: any) => ({ ...p, propertyDamage: e.target.value }))}
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px]"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>

          {/* description */}
          <div className="border-t pt-4">
            <div className="text-[13px] font-semibold mb-2">Details & Investigation</div>

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-12">
                <div className="text-[12px] text-muted-foreground mb-1">Description</div>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[90px]"
                  placeholder="What happened?"
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <div className="text-[12px] text-muted-foreground mb-1">Immediate Action</div>
                <textarea
                  value={form.immediateAction}
                  onChange={(e) => setForm((p: any) => ({ ...p, immediateAction: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[80px]"
                  placeholder="First response / containment"
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <div className="text-[12px] text-muted-foreground mb-1">Root Cause</div>
                <textarea
                  value={form.rootCause}
                  onChange={(e) => setForm((p: any) => ({ ...p, rootCause: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[80px]"
                  placeholder="Why it happened (5-why etc.)"
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <div className="text-[12px] text-muted-foreground mb-1">Corrective Action</div>
                <textarea
                  value={form.correctiveAction}
                  onChange={(e) => setForm((p: any) => ({ ...p, correctiveAction: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[80px]"
                  placeholder="Fix for current issue"
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <div className="text-[12px] text-muted-foreground mb-1">Preventive Action</div>
                <textarea
                  value={form.preventiveAction}
                  onChange={(e) => setForm((p: any) => ({ ...p, preventiveAction: e.target.value }))}
                  className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-[12px] min-h-[80px]"
                  placeholder="Prevent recurrence"
                />
              </div>

              <div className="col-span-12 md:col-span-4">
                <div className="text-[12px] text-muted-foreground mb-1">Close Date (if Closed)</div>
                <div className={cn("border px-2 py-2 rounded-none bg-[hsl(var(--background))]", form.status !== "CLOSED" && "opacity-60")}>
                  <SmartDatePicker
                    mode="single"
                    value={form.closeDate}
                    placeholder="Select date"
                    onChange={(v) => setForm((p: any) => ({ ...p, closeDate: String(v || "") }))}
                    disabled={form.status !== "CLOSED"}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* attachment */}
          <div className="border-t pt-4">
            <div className="text-[13px] font-semibold mb-2">Attachment</div>
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-8">
                <div className="text-[12px] text-muted-foreground mb-1">Evidence (PDF/Image)</div>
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
                <Button variant="outline" className="rounded-none h-9 text-[12px]" onClick={() => setOpenDoc(true)} type="button">
                  <FileText className="w-4 h-4 mr-2" />
                  View
                </Button>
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
        title="Attachment Preview"
        subtitle={form.incidentCode ? `Incident: ${String(form.incidentCode)}` : "Preview"}
        width={980}
      >
        <DocPreview url={docToShow} />
      </SmartDrawer>
    </div>
  );
}

(IncidentsForm as any).formMeta = incidentsFormMeta;
