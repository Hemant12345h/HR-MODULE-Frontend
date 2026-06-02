// peoplehr/employees/assets/itaccessmanagement/forms/ITAccessMasters.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import SmartSelect, { type SmartOption, type SmartSelectValue } from "@/compos/other/SmartSelect";
import { Plus, Trash2, Save } from "lucide-react";
import IconButton from "@/compos/other/IconButton";
import { toast } from "react-toastify";

export const itAccessMastersMeta = {
  title: "Masters",
  subtitle: "Create Categories and Types (Types belong to a Category).",
};

type Props = {
  onTitleChange?: (title: string, subtitle: string) => void;
};

type CatRow = {
  id: string;
  key: string; // HARDWARE / SOFTWARE / NETWORK
  name: string;
  active: "yes" | "no";
  description: string;
};

type TypeRow = {
  id: string;
  categoryKey: string;
  key: string;
  name: string;
  requiresApproval: "yes" | "no";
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

export default function ITAccessMasters({ onTitleChange }: Props) {
  const [cats, setCats] = useState<CatRow[]>([
    { id: uid(), key: "HARDWARE", name: "Hardware Assets", active: "yes", description: "Physical IT assets" },
    { id: uid(), key: "SOFTWARE", name: "Software Access", active: "yes", description: "Accounts/roles" },
    { id: uid(), key: "NETWORK", name: "Network Access", active: "yes", description: "VPN/WiFi/Firewall rules" },
  ]);

  const [types, setTypes] = useState<TypeRow[]>([
    { id: uid(), categoryKey: "HARDWARE", key: "LAPTOP", name: "Laptop", requiresApproval: "yes", active: "yes" },
    { id: uid(), categoryKey: "SOFTWARE", key: "EMAIL", name: "Email", requiresApproval: "yes", active: "yes" },
    { id: uid(), categoryKey: "NETWORK", key: "VPN", name: "VPN", requiresApproval: "yes", active: "yes" },
  ]);

  useEffect(() => {
    onTitleChange?.(itAccessMastersMeta.title, itAccessMastersMeta.subtitle);
  }, [onTitleChange]);

  const catOptions: SmartOption[] = useMemo(() => {
    const base = cats
      .filter((c) => c.active === "yes")
      .map((c) => ({ label: `${c.name} (${c.key})`, value: c.key }));
    return base.length ? base : cats.map((c) => ({ label: `${c.name} (${c.key})`, value: c.key }));
  }, [cats]);

  const addCat = () => {
    setCats((p) => [
      ...p,
      { id: uid(), key: `CAT_${p.length + 1}`, name: "New Category", active: "yes", description: "" },
    ]);
  };

  const addType = () => {
    const first = cats[0]?.key || "HARDWARE";
    setTypes((p) => [
      ...p,
      {
        id: uid(),
        categoryKey: first,
        key: `TYPE_${p.length + 1}`,
        name: "New Type",
        requiresApproval: "yes",
        active: "yes",
      },
    ]);
  };

  const removeCat = (id: string) => {
    const cat = cats.find((c) => c.id === id);
    if (!cat) return;

    // also remove types that belong to this category key
    setTypes((p) => p.filter((t) => t.categoryKey !== cat.key));
    setCats((p) => p.filter((c) => c.id !== id));
  };

  const saveMasters = () => {
    // minimal validation
    const catKeys = new Set<string>();
    for (const c of cats) {
      const k = c.key.trim();
      const n = c.name.trim();
      if (!k || !n) return toast.error("Category Key and Name are required.");
      if (catKeys.has(k)) return toast.error(`Duplicate category key: ${k}`);
      catKeys.add(k);
    }

    const typeKeysByCat = new Map<string, Set<string>>();
    for (const t of types) {
      const ck = t.categoryKey.trim();
      const tk = t.key.trim();
      const tn = t.name.trim();
      if (!ck || !tk || !tn) return toast.error("Type Category, Key and Name are required.");

      if (!catKeys.has(ck)) return toast.error(`Type mapped to missing category: ${ck}`);

      if (!typeKeysByCat.has(ck)) typeKeysByCat.set(ck, new Set());
      const set = typeKeysByCat.get(ck)!;
      if (set.has(tk)) return toast.error(`Duplicate type key under ${ck}: ${tk}`);
      set.add(tk);
    }

    toast.success("Masters saved (dummy).");
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={saveMasters}
            className="border px-2 py-1 text-[12px] rounded-none inline-flex items-center gap-1 hover:border-[hsl(var(--primary))]"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>

        {/* Categories */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Categories</div>
              <div className="text-[12px] text-muted-foreground">Used across inventory + access.</div>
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
                        onChange={(e) =>
                          setCats((p) => p.map((x) => (x.id === c.id ? { ...x, key: keyify(e.target.value) } : x)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      />
                    </td>

                    <td className="p-2">
                      <SmartSelect
                        type="combo"
                        value={c.name}
                        options={cats.map((x) => ({ label: x.name, value: x.name }))}
                        placeholder="Category name"
                        onAdd={(label) => {
                          // just accept label; key stays editable
                          setCats((p) => p.map((x) => (x.id === c.id ? { ...x, name: label } : x)));
                        }}
                        onChange={(v: SmartSelectValue) => {
                          setCats((p) => p.map((x) => (x.id === c.id ? { ...x, name: String(v || "") } : x)));
                        }}
                      />
                    </td>

                    <td className="p-2">
                      <select
                        value={c.active}
                        onChange={(e) =>
                          setCats((p) => p.map((x) => (x.id === c.id ? { ...x, active: e.target.value as any } : x)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>

                    <td className="p-2">
                      <input
                        value={c.description}
                        onChange={(e) =>
                          setCats((p) => p.map((x) => (x.id === c.id ? { ...x, description: e.target.value } : x)))
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                        placeholder="Optional"
                      />
                    </td>

                    <td className="p-2 text-right">
                      <IconButton danger title="Remove" onClick={() => removeCat(c.id)}>
                        <Trash2 className="w-4 h-4" />
                      </IconButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-2 text-[11px] text-muted-foreground">
              Tip: Keep Category <span className="font-medium text-foreground">Key</span> stable; Types and inventory map to it.
            </div>
          </div>
        </div>

        {/* Types */}
        <div className="border bg-[hsl(var(--card))] rounded-none">
          <div className="px-3 py-2 border-b flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Types</div>
              <div className="text-[12px] text-muted-foreground">Types belong to a category (ex: HARDWARE → LAPTOP).</div>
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
                  <th className="text-left p-2 w-[260px]">Category</th>
                  <th className="text-left p-2 w-[180px]">Key</th>
                  <th className="text-left p-2 w-[260px]">Name</th>
                  <th className="text-left p-2 w-[150px]">Needs Approval</th>
                  <th className="text-left p-2 w-[120px]">Active</th>
                  <th className="text-right p-2 w-[90px]">Action</th>
                </tr>
              </thead>

              <tbody>
                {types.map((t, i) => (
                  <tr key={t.id} className="border-b">
                    <td className="p-2">{i + 1}</td>

                    <td className="p-2">
                      <div className="border bg-[hsl(var(--background))] px-2 py-1 rounded-none">
                        <SmartSelect
                          type="single"
                          value={t.categoryKey}
                          options={catOptions}
                          placeholder="Select category"
                          onChange={(v) =>
                            setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, categoryKey: String(v || "") } : x)))
                          }
                        />
                      </div>
                    </td>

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
                      <SmartSelect
                        type="combo"
                        value={t.name}
                        options={types.map((x) => ({ label: x.name, value: x.name }))}
                        placeholder="Type name"
                        onAdd={(label) => {
                          setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, name: label } : x)));
                        }}
                        onChange={(v: SmartSelectValue) => {
                          setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, name: String(v || "") } : x)));
                        }}
                      />
                    </td>

                    <td className="p-2">
                      <select
                        value={t.requiresApproval}
                        onChange={(e) =>
                          setTypes((p) =>
                            p.map((x) => (x.id === t.id ? { ...x, requiresApproval: e.target.value as any } : x))
                          )
                        }
                        className="w-full border px-2 py-1 rounded-none bg-[hsl(var(--background))]"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </td>

                    <td className="p-2">
                      <select
                        value={t.active}
                        onChange={(e) =>
                          setTypes((p) => p.map((x) => (x.id === t.id ? { ...x, active: e.target.value as any } : x)))
                        }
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

            <div className="mt-2 text-[11px] text-muted-foreground">
              Save wiring later: Categories/Types will drive dropdowns in inventory + allotment + access.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(ITAccessMasters as any).formMeta = itAccessMastersMeta;
