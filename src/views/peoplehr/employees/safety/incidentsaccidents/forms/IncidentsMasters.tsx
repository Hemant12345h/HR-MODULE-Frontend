// peoplehr/employees/safety/incidentsaccidents/forms/IncidentsMasters.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import SmartSelect, { type SmartOption, type SmartSelectValue } from "@/compos/other/SmartSelect";
import IconButton from "@/compos/other/IconButton";
import { Plus, Save, Trash2 } from "lucide-react";

export const incidentsMastersMeta = {
  title: "Safety Masters",
  subtitle: "Maintain incident types, categories and severity settings.",
};

type Props = {
  onTitleChange?: (title: string, subtitle: string) => void;
};

type TypeRow = {
  id: string;
  key: string; // INCIDENT/ACCIDENT/NEAR_MISS/UNSAFE_ACT
  name: string;
  active: "yes" | "no";
  description: string;
};

type CatRow = {
  id: string;
  key: string; // SLIP_TRIP_FALL/VEHICLE/...
  name: string;
  active: "yes" | "no";
  description: string;
};

type SevRow = {
  id: string;
  key: string; // LOW/MEDIUM/HIGH/CRITICAL
  notifyRole: string;
  targetCloseDays: number;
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

export default function IncidentsMasters({ onTitleChange }: Props) {
  const [types, setTypes] = useState<TypeRow[]>([
    { id: uid(), key: "INCIDENT", name: "Incident", active: "yes", description: "Unplanned event, minor impact" },
    { id: uid(), key: "ACCIDENT", name: "Accident", active: "yes", description: "Event with injury/damage" },
    { id: uid(), key: "NEAR_MISS", name: "Near Miss", active: "yes", description: "Could have caused harm" },
    { id: uid(), key: "UNSAFE_ACT", name: "Unsafe Act", active: "yes", description: "Unsafe behavior/condition" },
  ]);

  const [cats, setCats] = useState<CatRow[]>([
    { id: uid(), key: "HOUSEKEEPING", name: "Housekeeping", active: "yes", description: "Clutter, spills, cables" },
    { id: uid(), key: "SLIP_TRIP_FALL", name: "Slip/Trip/Fall", active: "yes", description: "Falls, slips, trips" },
    { id: uid(), key: "VEHICLE", name: "Vehicle/Forklift", active: "yes", description: "Vehicle movement related" },
    { id: uid(), key: "ELECTRICAL", name: "Electrical", active: "yes", description: "Electrical hazard" },
  ]);

  const [sev, setSev] = useState<SevRow[]>([
    { id: uid(), key: "LOW", notifyRole: "Supervisor", targetCloseDays: 14, active: "yes" },
    { id: uid(), key: "MEDIUM", notifyRole: "HSE Officer", targetCloseDays: 7, active: "yes" },
    { id: uid(), key: "HIGH", notifyRole: "HSE + Manager", targetCloseDays: 3, active: "yes" },
    { id: uid(), key: "CRITICAL", notifyRole: "HSE + GM", targetCloseDays: 1, active: "yes" },
  ]);

  useEffect(() => {
    onTitleChange?.(incidentsMastersMeta.title, incidentsMastersMeta.subtitle);
  }, [onTitleChange]);

  const addType = () => setTypes((p) => [...p, { id: uid(), key: `TYPE_${p.length + 1}`, name: "New Type", active: "yes", description: "" }]);
  const addCat = () => setCats((p) => [...p, { id: uid(), key: `CAT_${p.length + 1}`, name: "New Category", active: "yes", description: "" }]);
  const addSev = () => setSev((p) => [...p, { id: uid(), key: `SEV_${p.length + 1}`, notifyRole: "Supervisor", targetCloseDays: 7, active: "yes" }]);

  const save = () => {
    // very basic validation
    for (const t of types) if (!t.key.trim() || !t.name.trim()) return toast.error("Type key & name required.");
    for (const c of cats) if (!c.key.trim() || !c.name.trim()) return toast.error("Category key & name required.");
    for (const s of sev) if (!s.key.trim()) return toast.error("Severity key required.");

    toast.success("Masters saved (dummy).");
  };

  const nameOptionsTypes = useMemo(() => types.map((x) => ({ label: x.name, value: x.name })), [types]);
  const nameOptionsCats = useMemo(() => cats.map((x) => ({ label: x.name, value: x.name })), [cats]);

  const roleOptions: SmartOption[] = useMemo(
    () => [
      { label: "Supervisor", value: "Supervisor" },
      { label: "HSE Officer", value: "HSE Officer" },
      { label: "HSE + Manager", value: "HSE + Manager" },
      { label: "HSE + GM", value: "HSE + GM" },
    ],
    []
  );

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

        {/* Types */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Incident Types</div>
              <div className="text-[12px] text-muted-foreground">Used to classify records.</div>
            </div>

            <button
              type="button"
              onClick={addType}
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
                  <th className="text-left p-2 w-[180px]">Key</th>
                  <th className="text-left p-2 w-[260px]">Name</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-left p-2">Description</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {types.map((t, i) => (
                  <tr key={t.id} className="border-b">
                    <td className="p-2">{i + 1}</td>

                    <td className="p-2">
                      <input
                        value={t.key}
                        onChange={(e) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, key: keyify(e.target.value) } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={t.name}
                        options={nameOptionsTypes}
                        placeholder="Type name"
                        onAdd={(label) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, name: label } : x)))}
                        onChange={(v: SmartSelectValue) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, name: String(v || "") } : x)))}
                      />
                    </td>

                    <td className="p-2">
                      <select
                        value={t.active}
                        onChange={(e) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, active: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>

                    <td className="p-2">
                      <input
                        value={t.description}
                        onChange={(e) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, description: e.target.value } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                        placeholder="Optional"
                      />
                    </td>

                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setTypes((p) => p.filter((x) => x.id !== t.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Categories */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Categories</div>
              <div className="text-[12px] text-muted-foreground">Detailed classification within a type.</div>
            </div>

            <button
              type="button"
              onClick={addCat}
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
                  <th className="text-left p-2 w-[180px]">Key</th>
                  <th className="text-left p-2 w-[260px]">Name</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-left p-2">Description</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {cats.map((c, i) => (
                  <tr key={c.id} className="border-b">
                    <td className="p-2">{i + 1}</td>

                    <td className="p-2">
                      <input
                        value={c.key}
                        onChange={(e) => setCats((p) => p.map((x) => (x.id === c.id ? { ...x, key: keyify(e.target.value) } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={c.name}
                        options={nameOptionsCats}
                        placeholder="Category name"
                        onAdd={(label) => setCats((p) => p.map((x) => (x.id === c.id ? { ...x, name: label } : x)))}
                        onChange={(v: SmartSelectValue) => setCats((p) => p.map((x) => (x.id === c.id ? { ...x, name: String(v || "") } : x)))}
                      />
                    </td>

                    <td className="p-2">
                      <select
                        value={c.active}
                        onChange={(e) => setCats((p) => p.map((x) => (x.id === c.id ? { ...x, active: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>

                    <td className="p-2">
                      <input
                        value={c.description}
                        onChange={(e) => setCats((p) => p.map((x) => (x.id === c.id ? { ...x, description: e.target.value } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                        placeholder="Optional"
                      />
                    </td>

                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setCats((p) => p.filter((x) => x.id !== c.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Severity */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Severity Settings</div>
              <div className="text-[12px] text-muted-foreground">Notify role + target closure days.</div>
            </div>

            <button
              type="button"
              onClick={addSev}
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
                  <th className="text-left p-2 w-[180px]">Key</th>
                  <th className="text-left p-2 w-[280px]">Notify Role</th>
                  <th className="text-left p-2 w-[180px]">Target Close (Days)</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {sev.map((s, i) => (
                  <tr key={s.id} className="border-b">
                    <td className="p-2">{i + 1}</td>

                    <td className="p-2">
                      <input
                        value={s.key}
                        onChange={(e) => setSev((p) => p.map((x) => (x.id === s.id ? { ...x, key: keyify(e.target.value) } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <div className="border px-2 py-1 rounded-none bg-[hsl(var(--background))]">
                        <SmartSelect
                          type="single"
                          value={s.notifyRole}
                          options={roleOptions}
                          placeholder="Select role"
                          onChange={(v) => setSev((p) => p.map((x) => (x.id === s.id ? { ...x, notifyRole: String(v || "") } : x)))}
                        />
                      </div>
                    </td>

                    <td className="p-2">
                      <input
                        type="number"
                        value={s.targetCloseDays}
                        min={0}
                        onChange={(e) => setSev((p) => p.map((x) => (x.id === s.id ? { ...x, targetCloseDays: Number(e.target.value || 0) } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <select
                        value={s.active}
                        onChange={(e) => setSev((p) => p.map((x) => (x.id === s.id ? { ...x, active: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>

                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setSev((p) => p.filter((x) => x.id !== s.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-2 text-[11px] text-muted-foreground">
              Wiring later: notifications + SLA rules can be applied based on Severity.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(IncidentsMasters as any).formMeta = incidentsMastersMeta;
