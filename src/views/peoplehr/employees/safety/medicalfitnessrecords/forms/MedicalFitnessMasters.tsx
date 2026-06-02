// peoplehr/employees/safety/medicalfitnessrecords/forms/MedicalFitnessMasters.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import SmartSelect, { type SmartOption, type SmartSelectValue } from "@/compos/other/SmartSelect";
import IconButton from "@/compos/other/IconButton";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "react-toastify";

export const medicalFitnessMastersMeta = {
  title: "Masters",
  subtitle: "Maintain exam types, fitness statuses and medical centers/doctors.",
};

type Props = {
  onTitleChange?: (title: string, subtitle: string) => void;
};

type ExamTypeRow = {
  id: string;
  key: string;
  name: string;
  active: "yes" | "no";
};

type StatusRow = {
  id: string;
  key: string;
  name: string;
  active: "yes" | "no";
};

type CenterRow = {
  id: string;
  name: string;
  city: string;
  active: "yes" | "no";
};

type DoctorRow = {
  id: string;
  centerName: string;
  name: string;
  active: "yes" | "no";
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `m_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function keyify(label: string) {
  return String(label || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
}

export default function MedicalFitnessMasters({ onTitleChange }: Props) {
  const [examTypes, setExamTypes] = useState<ExamTypeRow[]>([
    { id: uid(), key: "ANNUAL", name: "Annual", active: "yes" },
    { id: uid(), key: "PRE_EMPLOYMENT", name: "Pre Employment", active: "yes" },
    { id: uid(), key: "FIT_TO_WORK", name: "Fitness To Work", active: "yes" },
  ]);

  const [statuses, setStatuses] = useState<StatusRow[]>([
    { id: uid(), key: "FIT", name: "Fit", active: "yes" },
    { id: uid(), key: "RESTRICTED", name: "Restricted", active: "yes" },
    { id: uid(), key: "UNFIT", name: "Unfit", active: "yes" },
  ]);

  const [centers, setCenters] = useState<CenterRow[]>([
    { id: uid(), name: "City Health Clinic", city: "Mundra", active: "yes" },
    { id: uid(), name: "MedCare Diagnostics", city: "Ahmedabad", active: "yes" },
    { id: uid(), name: "Prime Hospital", city: "Surat", active: "yes" },
  ]);

  const [doctors, setDoctors] = useState<DoctorRow[]>([
    { id: uid(), centerName: "City Health Clinic", name: "Dr. Shah", active: "yes" },
    { id: uid(), centerName: "MedCare Diagnostics", name: "Dr. Mehta", active: "yes" },
    { id: uid(), centerName: "Prime Hospital", name: "Dr. Kulkarni", active: "yes" },
  ]);

  useEffect(() => {
    onTitleChange?.(medicalFitnessMastersMeta.title, medicalFitnessMastersMeta.subtitle);
  }, [onTitleChange]);

  const centerOptions: SmartOption[] = useMemo(() => {
    const active = centers.filter((c) => c.active === "yes");
    const base = (active.length ? active : centers).map((c) => ({
      label: `${c.name} (${c.city})`,
      value: c.name,
    }));
    return base;
  }, [centers]);

  const addExamType = () => setExamTypes((p) => [...p, { id: uid(), key: `TYPE_${p.length + 1}`, name: "New Type", active: "yes" }]);
  const addStatus = () => setStatuses((p) => [...p, { id: uid(), key: `STATUS_${p.length + 1}`, name: "New Status", active: "yes" }]);
  const addCenter = () => setCenters((p) => [...p, { id: uid(), name: "New Center", city: "", active: "yes" }]);
  const addDoctor = () => setDoctors((p) => [...p, { id: uid(), centerName: centers[0]?.name || "", name: "New Doctor", active: "yes" }]);

  const save = () => {
    // minimal validation
    const etKeys = new Set<string>();
    for (const x of examTypes) {
      if (!x.key.trim() || !x.name.trim()) return toast.error("Exam Type Key and Name are required.");
      if (etKeys.has(x.key.trim())) return toast.error(`Duplicate exam type key: ${x.key}`);
      etKeys.add(x.key.trim());
    }

    const stKeys = new Set<string>();
    for (const x of statuses) {
      if (!x.key.trim() || !x.name.trim()) return toast.error("Status Key and Name are required.");
      if (stKeys.has(x.key.trim())) return toast.error(`Duplicate status key: ${x.key}`);
      stKeys.add(x.key.trim());
    }

    for (const c of centers) {
      if (!c.name.trim()) return toast.error("Center name is required.");
    }

    for (const d of doctors) {
      if (!d.name.trim()) return toast.error("Doctor name is required.");
      if (!d.centerName.trim()) return toast.error("Doctor center is required.");
    }

    toast.success("Masters saved (dummy).");
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={save}
            className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>

        {/* Exam Types */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Exam Types</div>
              <div className="text-[12px] text-muted-foreground">Annual / Pre-employment / Fit-to-work...</div>
            </div>
            <button
              type="button"
              onClick={addExamType}
              className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          <div className="p-3 overflow-auto">
            <table className="w-full border-collapse text-[12px] min-w-[820px]">
              <thead>
                <tr className="border-b bg-[hsl(var(--background))]">
                  <th className="text-left p-2 w-[60px]">S.No</th>
                  <th className="text-left p-2 w-[200px]">Key</th>
                  <th className="text-left p-2">Name</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {examTypes.map((x, i) => (
                  <tr key={x.id} className="border-b">
                    <td className="p-2">{i + 1}</td>
                    <td className="p-2">
                      <input
                        value={x.key}
                        onChange={(e) =>
                          setExamTypes((p) => p.map((r) => (r.id === x.id ? { ...r, key: keyify(e.target.value) } : r)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>
                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={x.name}
                        options={examTypes.map((r) => ({ label: r.name, value: r.name }))}
                        placeholder="Type name"
                        onAdd={(label) => setExamTypes((p) => p.map((r) => (r.id === x.id ? { ...r, name: label } : r)))}
                        onChange={(v: SmartSelectValue) =>
                          setExamTypes((p) => p.map((r) => (r.id === x.id ? { ...r, name: String(v || "") } : r)))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={x.active}
                        onChange={(e) => setExamTypes((p) => p.map((r) => (r.id === x.id ? { ...r, active: e.target.value as any } : r)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>
                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setExamTypes((p) => p.filter((r) => r.id !== x.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fitness Status */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Fitness Status</div>
              <div className="text-[12px] text-muted-foreground">Fit / Restricted / Unfit</div>
            </div>
            <button
              type="button"
              onClick={addStatus}
              className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          <div className="p-3 overflow-auto">
            <table className="w-full border-collapse text-[12px] min-w-[820px]">
              <thead>
                <tr className="border-b bg-[hsl(var(--background))]">
                  <th className="text-left p-2 w-[60px]">S.No</th>
                  <th className="text-left p-2 w-[200px]">Key</th>
                  <th className="text-left p-2">Name</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {statuses.map((x, i) => (
                  <tr key={x.id} className="border-b">
                    <td className="p-2">{i + 1}</td>
                    <td className="p-2">
                      <input
                        value={x.key}
                        onChange={(e) =>
                          setStatuses((p) => p.map((r) => (r.id === x.id ? { ...r, key: keyify(e.target.value) } : r)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>
                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={x.name}
                        options={statuses.map((r) => ({ label: r.name, value: r.name }))}
                        placeholder="Status name"
                        onAdd={(label) => setStatuses((p) => p.map((r) => (r.id === x.id ? { ...r, name: label } : r)))}
                        onChange={(v: SmartSelectValue) =>
                          setStatuses((p) => p.map((r) => (r.id === x.id ? { ...r, name: String(v || "") } : r)))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={x.active}
                        onChange={(e) => setStatuses((p) => p.map((r) => (r.id === x.id ? { ...r, active: e.target.value as any } : r)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>
                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setStatuses((p) => p.filter((r) => r.id !== x.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Centers */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Medical Centers</div>
              <div className="text-[12px] text-muted-foreground">Clinics/hospitals for exams</div>
            </div>
            <button
              type="button"
              onClick={addCenter}
              className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          <div className="p-3 overflow-auto">
            <table className="w-full border-collapse text-[12px] min-w-[920px]">
              <thead>
                <tr className="border-b bg-[hsl(var(--background))]">
                  <th className="text-left p-2 w-[60px]">S.No</th>
                  <th className="text-left p-2 w-[420px]">Name</th>
                  <th className="text-left p-2 w-[220px]">City</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {centers.map((c, i) => (
                  <tr key={c.id} className="border-b">
                    <td className="p-2">{i + 1}</td>
                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={c.name}
                        options={centers.map((x) => ({ label: x.name, value: x.name }))}
                        placeholder="Center name"
                        onAdd={(label) => setCenters((p) => p.map((x) => (x.id === c.id ? { ...x, name: label } : x)))}
                        onChange={(v: SmartSelectValue) =>
                          setCenters((p) => p.map((x) => (x.id === c.id ? { ...x, name: String(v || "") } : x)))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <input
                        value={c.city}
                        onChange={(e) => setCenters((p) => p.map((x) => (x.id === c.id ? { ...x, city: e.target.value } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                        placeholder="City"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={c.active}
                        onChange={(e) => setCenters((p) => p.map((x) => (x.id === c.id ? { ...x, active: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>
                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => {
                        setDoctors((p) => p.filter((d) => d.centerName !== c.name));
                        setCenters((p) => p.filter((x) => x.id !== c.id));
                      }}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Doctors */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Doctors</div>
              <div className="text-[12px] text-muted-foreground">Doctors mapped to centers</div>
            </div>
            <button
              type="button"
              onClick={addDoctor}
              className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          <div className="p-3 overflow-auto">
            <table className="w-full border-collapse text-[12px] min-w-[980px]">
              <thead>
                <tr className="border-b bg-[hsl(var(--background))]">
                  <th className="text-left p-2 w-[60px]">S.No</th>
                  <th className="text-left p-2 w-[420px]">Center</th>
                  <th className="text-left p-2">Doctor</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d, i) => (
                  <tr key={d.id} className="border-b">
                    <td className="p-2">{i + 1}</td>
                    <td className="p-2">
                      <div className="border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
                        <SmartSelect
                          type="single"
                          value={d.centerName}
                          options={centerOptions}
                          placeholder="Select center"
                          onChange={(v) => setDoctors((p) => p.map((x) => (x.id === d.id ? { ...x, centerName: String(v || "") } : x)))}
                        />
                      </div>
                    </td>
                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={d.name}
                        options={doctors.map((x) => ({ label: x.name, value: x.name }))}
                        placeholder="Doctor name"
                        onAdd={(label) => setDoctors((p) => p.map((x) => (x.id === d.id ? { ...x, name: label } : x)))}
                        onChange={(v: SmartSelectValue) =>
                          setDoctors((p) => p.map((x) => (x.id === d.id ? { ...x, name: String(v || "") } : x)))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={d.active}
                        onChange={(e) => setDoctors((p) => p.map((x) => (x.id === d.id ? { ...x, active: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>
                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setDoctors((p) => p.filter((x) => x.id !== d.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

(MedicalFitnessMasters as any).formMeta = medicalFitnessMastersMeta;
