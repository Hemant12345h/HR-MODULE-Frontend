// erp-frontend/src/views/org/org-structure/costcenters/forms/CostCenterAssign.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import SearchInput from "@/compos/other/SearchInput";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import { Link2, Trash2, SquareArrowOutUpRight, CircleAlert } from "lucide-react";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { http, unwrap, apiErrMsg } from "@/api/http";

/* ----------------------------- meta ----------------------------- */

export const formMeta = {
  title: "Cost Center Assignments",
  subtitle: "Assign one cost center to multiple BU/Branch/Location (many-to-many).",
};

const API_PREFIX = "/org";

/* ----------------------------- types ----------------------------- */

type TargetType = "bu" | "branch" | "location";

type CostCenterWire = {
  cc_uuid: string;
  cost_center_code: string;
  cost_center_name: string;
};

type AssignmentWire = {
  cca_uuid: string;
  cc_uuid: string;
  target_type: TargetType;
  target_uuid: string;
  allocation_percent: number;
  is_primary: boolean;
  effective_from?: string | null;
  effective_to?: string | null;
  status: string;
  notes?: string | null;
};

type AssignmentForm = {
  ccaUuid: string;
  ccUuid: string;

  targetType: TargetType;
  targetUuid: string;

  allocationPercent: number;
  isPrimary: boolean;

  effectiveFrom: string;
  effectiveTo: string;

  status: string;
  notes: string;
};

type LookupItem = {
  id: string;
  label: string;
  code?: string;
};

type Opt = { label: string; value: string };

/* ---------------- small http helpers ---------------- */

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function post<T>(url: string, data?: any) {
  try {
    const res = await http.post(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function put<T>(url: string, data?: any) {
  try {
    const res = await http.put(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function delReq<T>(url: string, config?: any) {
  try {
    const res = await http.delete(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ----------------------------- helpers ----------------------------- */

function normalizeLookupList(input: any): LookupItem[] {
  const arr = Array.isArray(input) ? input : input?.items || input?.data || [];
  if (!Array.isArray(arr)) return [];

  const out: LookupItem[] = [];
  for (const x of arr) {
    const id = String(
      x?.id ?? x?.uuid ?? x?.item_uuid ?? x?.public_id ?? x?.value ?? x?.key ?? ""
    ).trim();

    const label = String(
      x?.label ?? x?.name ?? x?.title ?? x?.text ?? x?.display ?? ""
    ).trim();

    const code =
      x?.code !== undefined && x?.code !== null ? String(x.code).trim() : undefined;

    if (!id) continue;
    out.push({ id, label: label || id, code });
  }
  return out;
}

function toAssignmentForm(x: AssignmentWire): AssignmentForm {
  return {
    ccaUuid: x.cca_uuid,
    ccUuid: x.cc_uuid,
    targetType: x.target_type,
    targetUuid: x.target_uuid,
    allocationPercent: Number(x.allocation_percent ?? 0),
    isPrimary: !!x.is_primary,
    effectiveFrom: x.effective_from || "",
    effectiveTo: x.effective_to || "",
    status: x.status || "active",
    notes: x.notes || "",
  };
}

function toCreateUpdateWire(f: AssignmentForm) {
  return {
    target_type: f.targetType,
    target_uuid: f.targetUuid,
    allocation_percent: Number(f.allocationPercent ?? 0),
    is_primary: !!f.isPrimary,
    effective_from: f.effectiveFrom || null,
    effective_to: f.effectiveTo || null,
    status: f.status || "active",
    notes: f.notes || null,
  };
}

function ensurePercent(n: number) {
  if (!Number.isFinite(n)) return 0;
  if (n < 0) return 0;
  if (n > 100) return 100;
  return Math.round(n * 100) / 100;
}

/* ----------------------------- APIs ----------------------------- */

async function getCostCenter(ccUuid: string): Promise<CostCenterWire> {
  return get<CostCenterWire>(`${API_PREFIX}/cost-centers/${encodeURIComponent(ccUuid)}`);
}

async function listAssignments(ccUuid: string): Promise<AssignmentWire[]> {
  return get<AssignmentWire[]>(
    `${API_PREFIX}/cost-centers/${encodeURIComponent(ccUuid)}/assignments`
  );
}

async function addAssignment(ccUuid: string, payload: any): Promise<AssignmentWire> {
  return post<AssignmentWire>(
    `${API_PREFIX}/cost-centers/${encodeURIComponent(ccUuid)}/assignments`,
    payload
  );
}

async function updateAssignment(ccaUuid: string, payload: any): Promise<AssignmentWire> {
  return put<AssignmentWire>(
    `${API_PREFIX}/cost-center-assignments/${encodeURIComponent(ccaUuid)}`,
    payload
  );
}

async function deleteAssignment(ccaUuid: string): Promise<any> {
  return delReq<any>(`${API_PREFIX}/cost-center-assignments/${encodeURIComponent(ccaUuid)}`);
}

/**
 * ✅ dropdowns: orgmasters first, fallback to orgstructure endpoints
 */

const MASTER_KEYS: Record<TargetType, string> = {
  bu: "business_units",
  branch: "branches",
  location: "locations",
};

async function getLookup(kind: TargetType): Promise<LookupItem[]> {
  const raw = await get<any>(`${API_PREFIX}/orgmasters/${MASTER_KEYS[kind]}/items?status=active`);
  return normalizeLookupList(raw); // ✅ makes {id,label,code}
}



/* ----------------------------- component ----------------------------- */

export default function CostCenterAssign({
  ccUuid,
  onPickCostCenter,
}: {
  ccUuid: string;
  onPickCostCenter?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);

  const [cc, setCc] = useState<{ ccUuid: string; code: string; name: string } | null>(
    null
  );
  const [rows, setRows] = useState<AssignmentForm[]>([]);
  const [q, setQ] = useState("");
  const [editCcaUuid, setEditCcaUuid] = useState("");

  const [lookups, setLookups] = useState<Record<TargetType, LookupItem[]>>({
    bu: [],
    branch: [],
    location: [],
  });

  const [form, setForm] = useState<AssignmentForm>({
    ccaUuid: "",
    ccUuid: "",
    targetType: "bu",
    targetUuid: "",
    allocationPercent: 100,
    isPrimary: false,
    effectiveFrom: "",
    effectiveTo: "",
    status: "active",
    notes: "",
  });

  const reqSeq = useRef(0);
  const lookupSeq = useRef(0);
  const toasted = useRef<Record<string, boolean>>({});

  const toastOnce = (key: string, msg: string) => {
    if (toasted.current[key]) return;
    toasted.current[key] = true;
    toast.error(msg);
  };

  const resetForm = (nextType: TargetType = "bu") => {
    setEditCcaUuid("");
    setForm({
      ccaUuid: "",
      ccUuid,
      targetType: nextType,
      targetUuid: "",
      allocationPercent: 100,
      isPrimary: false,
      effectiveFrom: "",
      effectiveTo: "",
      status: "active",
      notes: "",
    });
  };

  const fetchLookup = async (kind: TargetType) => {
    const seq = ++lookupSeq.current;
    try {
      setLookupLoading(true);
      const list = await getLookup(kind);
      if (seq !== lookupSeq.current) return;

      setLookups((p) => ({ ...p, [kind]: list }));

      if (list.length === 0) {
        toastOnce(`lookup_empty_${kind}`, `No ${kind.toUpperCase()} values found in master/lookup.`);
      }
    } catch (e: any) {
      if (seq !== lookupSeq.current) return;
      toast.error(e?.message || `Failed to load ${kind} lookup.`);
      setLookups((p) => ({ ...p, [kind]: [] }));
    } finally {
      if (seq === lookupSeq.current) setLookupLoading(false);
    }
  };

  const load = async () => {
    if (!ccUuid) return;

    const seq = ++reqSeq.current;
    try {
      setLoading(true);

      const [ccx, asx] = await Promise.all([getCostCenter(ccUuid), listAssignments(ccUuid)]);
      if (seq !== reqSeq.current) return;

      setCc({
        ccUuid: ccx.cc_uuid,
        code: ccx.cost_center_code,
        name: ccx.cost_center_name,
      });

      const mapped = (asx || []).map(toAssignmentForm);
      setRows(mapped);

      resetForm("bu");

      // preload current type for fast UX + label resolution for existing rows
      const types = new Set<TargetType>(mapped.map((r) => r.targetType));
      types.add("bu");
      for (const t of Array.from(types)) {
        // eslint-disable-next-line no-await-in-loop
        await fetchLookup(t);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to load assignments.");
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ccUuid]);

  const lookupMap = useMemo(() => {
    const mk = (arr: LookupItem[]) => new Map(arr.map((x) => [x.id, x]));
    return {
      bu: mk(lookups.bu),
      branch: mk(lookups.branch),
      location: mk(lookups.location),
    };
  }, [lookups]);

  const targetLabel = (t: TargetType, id: string) => {
    const it = lookupMap[t].get(id);
    if (!it) return id;
    return it.code ? `${it.label} (${it.code})` : it.label;
  };

  const targetOptions: Opt[] = useMemo(() => {
    const arr = lookups[form.targetType] || [];
    return arr.map((x) => ({
      label: x.code ? `${x.label} (${x.code})` : x.label,
      value: x.id,
    }));
  }, [lookups, form.targetType]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;

    return rows.filter((r) => {
      const lbl = targetLabel(r.targetType, r.targetUuid).toLowerCase();
      return (
        (r.targetType || "").toLowerCase().includes(s) ||
        lbl.includes(s) ||
        (r.targetUuid || "").toLowerCase().includes(s) ||
        String(r.allocationPercent ?? "").includes(s) ||
        (r.status || "").toLowerCase().includes(s)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q, lookupMap]);

  const onChange = (name: string, value: FieldValue) => {
    // ✅ dependent dropdown: when targetType changes -> fetch lookup -> clear targetUuid
    if (name === "targetType") {
      const next = (String(value || "bu") as TargetType) || "bu";
      setForm((p) => ({ ...p, targetType: next, targetUuid: "" }));
      void fetchLookup(next);
      return;
    }

    setForm((p) => ({ ...p, [name]: value as any }));
  };

  const edit = async (r: AssignmentForm) => {
    setEditCcaUuid(r.ccaUuid);

    // ensure lookup for that type exists (so options show)
    if ((lookups[r.targetType] || []).length === 0) {
      await fetchLookup(r.targetType);
    }

    setForm({ ...r });
  };

  const del = (r: AssignmentForm) => {
    showConfirmToast({
      title: "Delete Assignment?",
      message: `Remove mapping: ${r.targetType.toUpperCase()} → ${targetLabel(
        r.targetType,
        r.targetUuid
      )} ?`,
      yesLabel: "Yes, delete",
      noLabel: "Cancel",
      onYes: async () => {
        try {
          setLoading(true);
          await deleteAssignment(r.ccaUuid);
          toast.success("Assignment deleted.");
          load();
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
          setLoading(false);
        }
      },
    });
  };

  const save = async () => {
    if (!ccUuid) return;

    if (!String(form.targetUuid || "").trim()) return toast.error("Select Target.");

    const pct = ensurePercent(Number(form.allocationPercent ?? 0));
    if (pct <= 0) return toast.error("Allocation % must be > 0 and <= 100.");

    if (targetOptions.length === 0) {
      return toast.error("No targets available for selected type.");
    }

    try {
      setLoading(true);

      const payload = { ...toCreateUpdateWire({ ...form, allocationPercent: pct }) };

      if (editCcaUuid) {
        await updateAssignment(editCcaUuid, payload);
        toast.success("Assignment updated.");
      } else {
        await addAssignment(ccUuid, payload);
        toast.success("Assignment added.");
      }

      resetForm(form.targetType);
      load();
    } catch (e: any) {
      toast.error(e?.message || "Save failed.");
      setLoading(false);
    }
  };

  const clear = () => resetForm(form.targetType);

  const canSave =
    !loading &&
    !lookupLoading &&
    !!String(form.targetUuid || "").trim() &&
    ensurePercent(Number(form.allocationPercent ?? 0)) > 0;

  const fields: DynamicField[] = useMemo(
    () => [
      { type: "header", name: "h1", label: editCcaUuid ? "Update Mapping" : "Add Mapping", col: 12 },

      {
        name: "targetType",
        label: "Target Type",
        type: "select",
        col: 3,
        value: form.targetType,
        required: true,
        options: [
          { label: "Business Unit", value: "bu" },
          { label: "Branch", value: "branch" },
          { label: "Location", value: "location" },
        ],
      },

      {
        name: "targetUuid",
        label: "Target",
        type: "select",
        col: 5,
        value: form.targetUuid || "",
        required: true,
        options: targetOptions,
        helperRight: lookupLoading
          ? "Loading…"
          : targetOptions.length === 0
          ? "No values"
          : undefined,
        readonly: lookupLoading, // block selection while loading
      },

      {
        name: "allocationPercent",
        label: "Allocation %",
        type: "number",
        col: 2,
        value: String(form.allocationPercent ?? ""),
        required: true,
      },

      {
        name: "isPrimary",
        label: "Primary",
        type: "checkbox",
        col: 2,
        value: !!form.isPrimary,
        help: true,
        helpText: "Primary is enforced by backend (only one primary per target set).",
      },

      { name: "effectiveFrom", label: "Effective From", type: "date", col: 3, value: form.effectiveFrom || "" },
      { name: "effectiveTo", label: "Effective To", type: "date", col: 3, value: form.effectiveTo || "" },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 3,
        value: form.status || "active",
        options: [
          { label: "Active", value: "active" },
          { label: "On Hold", value: "on-hold" },
          { label: "Inactive", value: "inactive" },
        ],
      },

      { type: "spacer", name: "sp1", col: 3, height: 4 },

      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes || "" },
    ],
    [editCcaUuid, form, targetOptions, lookupLoading]
  );

  if (!ccUuid) {
    return (
      <div className="p-6">
        <Card className="p-4 rounded-none border bg-[hsl(var(--card))] flex items-start gap-3">
          <CircleAlert className="w-4 h-4 mt-[2px]" />
          <div className="min-w-0">
            <div className="text-sm font-semibold">No Cost Center selected</div>
            <div className="text-xs text-muted-foreground mt-1">
              Open a cost center and click Assignments.
            </div>
            <div className="mt-3">
              <Button className="rounded-none btn-pressable" variant="outline" onClick={onPickCostCenter}>
                Go to list
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card className="p-4 rounded-none border bg-[hsl(var(--card))]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              {cc ? `${cc.name} (${cc.code})` : "Cost Center"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Add multiple mappings (BU/Branch/Location). Primary is enforced by backend.
            </div>
          </div>

          <div className="w-full md:w-[320px]">
            <SearchInput value={q} onChange={setQ} placeholder="Search assignments..." />
          </div>
        </div>
      </Card>

      <Card className="p-4 rounded-none border bg-[hsl(var(--card))]">
        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-4 gap-3">
          <Button variant="outline" className="rounded-none btn-pressable" onClick={clear} disabled={loading}>
            Clear
          </Button>
          <Button className="rounded-none btn-pressable" onClick={save} disabled={!canSave}>
            {loading ? "Saving…" : editCcaUuid ? "Update Mapping" : "Add Mapping"}
          </Button>
        </div>
      </Card>

      <Card className="p-0 rounded-none border bg-[hsl(var(--card))] overflow-hidden">
        <div className="px-4 py-2 border-b text-xs font-semibold">
          Existing Assignments ({filtered.length})
        </div>

        <div className="divide-y">
          {filtered.map((r) => {
            const lbl = targetLabel(r.targetType, r.targetUuid);
            const primary = !!r.isPrimary;

            return (
              <div key={r.ccaUuid} className="px-4 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {r.targetType.toUpperCase()} • {lbl}
                    {primary ? <span className="ml-2 text-[10px] border px-1.5 py-[2px]">PRIMARY</span> : null}
                  </div>

                  <div className="text-[11px] text-muted-foreground mt-1">
                    Allocation: <span className="text-foreground">{r.allocationPercent ?? 0}%</span> • Status:{" "}
                    <span className="text-foreground">{r.status}</span>
                    {r.effectiveFrom ? ` • From: ${r.effectiveFrom}` : ""}
                    {r.effectiveTo ? ` • To: ${r.effectiveTo}` : ""}
                  </div>

                  {r.notes ? <div className="text-[11px] text-muted-foreground mt-1">{r.notes}</div> : null}
                </div>

                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn-pressable border px-2 py-2 flex items-center justify-center"
                    title="Edit"
                    onClick={() => edit(r)}
                    disabled={loading}
                  >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    className={cn("btn-pressable border px-2 py-2 flex items-center justify-center")}
                    title="Delete"
                    onClick={() => del(r)}
                    disabled={loading}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

(CostCenterAssign as any).formMeta = formMeta;
