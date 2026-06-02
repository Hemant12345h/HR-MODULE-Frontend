// peoplehr/employees/safety/compliancedeclarations/forms/DeclarationsMasters.tsx
"use client";

import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import IconButton from "@/compos/other/IconButton";
import SmartSelect from "@/compos/other/SmartSelect";
import { Plus, Save, Trash2 } from "lucide-react";

export const declarationsMastersMeta = {
  title: "Compliance Masters",
  subtitle: "Maintain declaration types and reminder rules (dummy).",
};

type Props = {
  onTitleChange?: (title: string, subtitle: string) => void;
};

type TypeRow = {
  id: string;
  key: string;
  name: string;
  defaultValidityDays: number;
  requiresAttachment: "yes" | "no";
  active: "yes" | "no";
};

type ReminderRow = {
  id: string;
  daysBeforeExpiry: number;
  notifyRole: string;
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
    .slice(0, 40);
}

export default function DeclarationsMasters({ onTitleChange }: Props) {
  const [types, setTypes] = useState<TypeRow[]>([
    { id: uid(), key: "PPE_COMPLIANCE", name: "PPE Compliance", defaultValidityDays: 365, requiresAttachment: "no", active: "yes" },
    { id: uid(), key: "DRUG_ALCOHOL", name: "Drug & Alcohol", defaultValidityDays: 365, requiresAttachment: "no", active: "yes" },
    { id: uid(), key: "CONFLICT_OF_INTEREST", name: "Conflict of Interest", defaultValidityDays: 365, requiresAttachment: "yes", active: "yes" },
    { id: uid(), key: "SAFETY_TRAINING", name: "Safety Training", defaultValidityDays: 180, requiresAttachment: "no", active: "yes" },
  ]);

  const [reminders, setReminders] = useState<ReminderRow[]>([
    { id: uid(), daysBeforeExpiry: 30, notifyRole: "HR", active: "yes" },
    { id: uid(), daysBeforeExpiry: 7, notifyRole: "HSE Officer", active: "yes" },
  ]);

  useEffect(() => {
    onTitleChange?.(declarationsMastersMeta.title, declarationsMastersMeta.subtitle);
  }, [onTitleChange]);

  const roleOptions = [
    { label: "HR", value: "HR" },
    { label: "HSE Officer", value: "HSE Officer" },
    { label: "Supervisor", value: "Supervisor" },
    { label: "Manager", value: "Manager" },
  ];

  const addType = () =>
    setTypes((p) => [
      ...p,
      { id: uid(), key: `TYPE_${p.length + 1}`, name: "New Type", defaultValidityDays: 365, requiresAttachment: "no", active: "yes" },
    ]);

  const addReminder = () =>
    setReminders((p) => [...p, { id: uid(), daysBeforeExpiry: 14, notifyRole: "HR", active: "yes" }]);

  const save = () => {
    for (const t of types) {
      if (!t.key.trim() || !t.name.trim()) return toast.error("Type key & name required.");
      if (!Number.isFinite(t.defaultValidityDays) || t.defaultValidityDays < 0) return toast.error("Validity days must be >= 0.");
    }
    for (const r of reminders) {
      if (!Number.isFinite(r.daysBeforeExpiry) || r.daysBeforeExpiry < 0) return toast.error("Reminder days must be >= 0.");
      if (!String(r.notifyRole || "").trim()) return toast.error("Reminder notify role required.");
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

        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Declaration Types</div>
              <div className="text-[12px] text-muted-foreground">Used in compliance declarations.</div>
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
            <table className="w-full border-collapse text-[12px] min-w-[980px]">
              <thead>
                <tr className="border-b bg-[hsl(var(--background))]">
                  <th className="text-left p-2 w-[60px]">S.No</th>
                  <th className="text-left p-2 w-[220px]">Key</th>
                  <th className="text-left p-2 w-[260px]">Name</th>
                  <th className="text-left p-2 w-[170px]">Validity Days</th>
                  <th className="text-left p-2 w-[170px]">Requires Attachment</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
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
                        onChange={(e) =>
                          setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, key: keyify(e.target.value) } : x)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <input
                        value={t.name}
                        onChange={(e) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={t.defaultValidityDays}
                        onChange={(e) =>
                          setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, defaultValidityDays: Number(e.target.value || 0) } : x)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <select
                        value={t.requiresAttachment}
                        onChange={(e) => setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, requiresAttachment: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="no">No</option>
                        <option value="yes">Yes</option>
                      </select>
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

        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Reminder Rules</div>
              <div className="text-[12px] text-muted-foreground">Notify before expiry (dummy).</div>
            </div>

            <button
              type="button"
              onClick={addReminder}
              className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          <div className="p-3 overflow-auto">
            <table className="w-full border-collapse text-[12px] min-w-[760px]">
              <thead>
                <tr className="border-b bg-[hsl(var(--background))]">
                  <th className="text-left p-2 w-[60px]">S.No</th>
                  <th className="text-left p-2 w-[200px]">Days Before Expiry</th>
                  <th className="text-left p-2 w-[280px]">Notify Role</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>
              <tbody>
                {reminders.map((r, i) => (
                  <tr key={r.id} className="border-b">
                    <td className="p-2">{i + 1}</td>

                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        value={r.daysBeforeExpiry}
                        onChange={(e) =>
                          setReminders((p) => p.map((x) => (x.id === r.id ? { ...x, daysBeforeExpiry: Number(e.target.value || 0) } : x)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <div className="border px-2 py-1 rounded-none bg-[hsl(var(--background))]">
                        <SmartSelect
                          type="single"
                          value={r.notifyRole}
                          options={roleOptions}
                          placeholder="Select role"
                          onChange={(v) => setReminders((p) => p.map((x) => (x.id === r.id ? { ...x, notifyRole: String(v || "") } : x)))}
                        />
                      </div>
                    </td>

                    <td className="p-2">
                      <select
                        value={r.active}
                        onChange={(e) => setReminders((p) => p.map((x) => (x.id === r.id ? { ...x, active: e.target.value as any } : x)))}
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>

                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => setReminders((p) => p.filter((x) => x.id !== r.id))}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-2 text-[11px] text-muted-foreground">
              Wiring later: schedule reminders based on Valid To + role mapping.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(DeclarationsMasters as any).formMeta = declarationsMastersMeta;
