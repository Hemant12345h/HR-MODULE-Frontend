// erp-frontend/src/views/org/org-structure/costcenters/forms/CostCenterForm.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { CostCenter } from "../costcenters";

export const formMeta = {
  title: "Cost Center",
  subtitle: "Create / update cost center master data.",
};

const API_PREFIX = "/org";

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

/* ---------------- backend-aligned wire types ---------------- */

type CostCenterView = {
  cc_uuid: string;

  cost_center_code: string;
  cost_center_name: string;

  // if backend updated to masters, these should exist:
  cost_center_type_uuid?: string | null;
  cost_group_uuid?: string | null;

  // old (text) fallback (if still present)
  cost_center_type?: string | null;
  cost_group?: string | null;

  linked_department_uuid: string;
  currency_uuid: string;

  annual_budget?: number | null;
  valid_from?: string | null;
  valid_to?: string | null;

  status: "active" | "on-hold" | "inactive" | string;
  remarks?: string | null;
};

type LookupItemWire = {
  item_uuid?: string;
  uuid?: string;
  id?: string;
  code?: string;
  label: string;
  value?: string;
};

type Opt = { label: string; value: string };

/* ---------------- mapping helpers ---------------- */

function strOrUndef(v: any): string | undefined {
  const s = String(v ?? "").trim();
  return s ? s : undefined;
}

function numOrNull(v: any): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : null;
}

function pickUUID(x: LookupItemWire): string {
  return String(x?.item_uuid ?? x?.uuid ?? x?.id ?? x?.value ?? "").trim();
}

function normalizeOpts(raw: any): Opt[] {
  const items: LookupItemWire[] = Array.isArray(raw) ? raw : raw?.items || raw?.data || [];
  const opts =
    Array.isArray(items) && items.length
      ? (items
          .map((x) => {
            const id = pickUUID(x);
            if (!id) return null;
            const code = String(x?.code ?? "").trim();
            const lbl = String(x?.label ?? "").trim();
            const label = code && lbl ? `${lbl} (${code})` : lbl || code || id;
            return { label, value: id };
          })
          .filter(Boolean) as Opt[])
      : [];
  return opts;
}

async function listMasterItems(masterKey: string): Promise<Opt[]> {
  const url = `${API_PREFIX}/orgmasters/${encodeURIComponent(masterKey)}/items?status=active`;
  const raw = await get<any>(url);
  return normalizeOpts(raw);
}

/* ---------------- entity mapping ---------------- */

function mapCostCenter(x: CostCenterView): CostCenter {
  return {
    ccUuid: String(x?.cc_uuid ?? ""),
    costCenterCode: x?.cost_center_code ?? "",
    costCenterName: x?.cost_center_name ?? "",

    // ✅ store UUIDs (after backend update)
    costCenterType: String(x?.cost_center_type_uuid ?? x?.cost_center_type ?? "") as any,
    costGroup: String(x?.cost_group_uuid ?? x?.cost_group ?? "") as any,

    linkedDepartment: String(x?.linked_department_uuid ?? "") as any,
    currency: String(x?.currency_uuid ?? "") as any,

    annualBudget: x?.annual_budget ?? null,
    validFrom: x?.valid_from ?? null,
    validTo: x?.valid_to ?? null,
    status: (x?.status ?? "active") as any,
    remarks: x?.remarks ?? null,
  };
}

function costCenterPayload(p: Partial<CostCenter>) {
  return {
    cost_center_code: strOrUndef(p.costCenterCode) || "",
    cost_center_name: strOrUndef(p.costCenterName) || "",

    // ✅ now org masters (UUIDs)
    cost_center_type_uuid: strOrUndef(p.costCenterType) || "",
    cost_group_uuid: strOrUndef(p.costGroup) || "",

    linked_department_uuid: strOrUndef(p.linkedDepartment) || "",
    currency_uuid: strOrUndef(p.currency) || "",

    annual_budget: numOrNull(p.annualBudget),
    valid_from: strOrUndef(p.validFrom) || null,
    valid_to: strOrUndef(p.validTo) || null,
    status: (strOrUndef(p.status) || "active") as any,
    remarks: strOrUndef(p.remarks) || null,
  };
}

/* ---------------- local APIs ---------------- */

async function getCostCenter(ccUuid: string): Promise<CostCenterView> {
  const id = String(ccUuid || "").trim();
  if (!id) throw new Error("Cost center id missing.");
  const url = `${API_PREFIX}/cost-centers/${encodeURIComponent(id)}`;
  return await get<CostCenterView>(url);
}

async function upsertCostCenter(payload: Partial<CostCenter>, action: "new" | "edit"): Promise<CostCenter> {
  const id = String(payload.ccUuid ?? "").trim();
  const isNew = action === "new" || !id;
  if (action === "edit" && !id) throw new Error("Missing Cost Center id for edit.");

  const url = `${API_PREFIX}/cost-centers${isNew ? "" : `/${encodeURIComponent(id)}`}`;
  const saved = await (isNew ? post : put)<CostCenterView>(url, costCenterPayload(payload));
  return mapCostCenter(saved);
}

/* ---------------- row mapping ---------------- */

function emptyForm(): CostCenter {
  return {
    ccUuid: "",
    costCenterCode: "",
    costCenterName: "",

    // now UUIDs
    costCenterType: "" as any,
    costGroup: "" as any,

    linkedDepartment: "" as any,
    currency: "" as any,

    annualBudget: null,
    validFrom: null,
    validTo: null,
    status: "active",
    remarks: null,
  };
}

function rowToForm(row?: CostCenter | null): CostCenter {
  if (!row) return emptyForm();
  const r: any = row;
  return {
    ccUuid: String(r.ccUuid ?? r.cc_uuid ?? ""),
    costCenterCode: String(r.costCenterCode ?? r.cost_center_code ?? ""),
    costCenterName: String(r.costCenterName ?? r.cost_center_name ?? ""),

    costCenterType: String(r.costCenterType ?? r.cost_center_type_uuid ?? r.cost_center_type ?? "") as any,
    costGroup: String(r.costGroup ?? r.cost_group_uuid ?? r.cost_group ?? "") as any,

    linkedDepartment: String(r.linkedDepartment ?? r.linked_department_uuid ?? "") as any,
    currency: String(r.currency ?? r.currency_uuid ?? "") as any,

    annualBudget: r.annualBudget ?? r.annual_budget ?? null,
    validFrom: r.validFrom ?? r.valid_from ?? null,
    validTo: r.validTo ?? r.valid_to ?? null,
    status: String(r.status ?? "active") as any,
    remarks: r.remarks ?? null,
  };
}

/* ---------------- component ---------------- */

export default function CostCenterForm({
  row,
  action = "new",
  onClose,
}: {
  row?: CostCenter | null;
  action?: "new" | "edit";
  onClose?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<CostCenter>(() => rowToForm(row));

  const [deptOpts, setDeptOpts] = useState<Opt[]>([]);
  const [currencyOpts, setCurrencyOpts] = useState<Opt[]>([]);
  const [typeOpts, setTypeOpts] = useState<Opt[]>([]);
  const [groupOpts, setGroupOpts] = useState<Opt[]>([]);

  const [missing, setMissing] = useState({
    departments: false,
    currencies: false,
    types: false,
    groups: false,
  });

  const toasted = useRef<Record<string, boolean>>({});

  const toastOnce = (key: string, msg: string) => {
    if (toasted.current[key]) return;
    toasted.current[key] = true;
    toast.error(msg);
  };

  // load all lookups once
  useEffect(() => {
    const run = async () => {
      try {
        const [deps, curs, types, groups] = await Promise.all([
          listMasterItems("departments").catch(() => [] as Opt[]),
          listMasterItems("currencies").catch(() => [] as Opt[]),
          listMasterItems("cost_center_types").catch(() => [] as Opt[]),
          listMasterItems("cost_center_groups").catch(() => [] as Opt[]),
        ]);

        setDeptOpts(deps);
        setCurrencyOpts(curs);
        setTypeOpts(types);
        setGroupOpts(groups);

        const nextMissing = {
          departments: deps.length === 0,
          currencies: curs.length === 0,
          types: types.length === 0,
          groups: groups.length === 0,
        };
        setMissing(nextMissing);

        if (nextMissing.departments) toastOnce("deps", "No Departments found. Add items in Org Masters → Departments.");
        if (nextMissing.currencies) toastOnce("curs", "No Currencies found. Add items in Org Masters → Currencies.");
        if (nextMissing.types) toastOnce("types", "No Cost Center Types found. Add items in Org Masters → Cost Center Types.");
        if (nextMissing.groups) toastOnce("groups", "No Cost Center Groups found. Add items in Org Masters → Cost Center Groups.");
      } catch {
        // if Promise.all itself fails (rare)
        setMissing({ departments: true, currencies: true, types: true, groups: true });
        toastOnce("all", "Failed to load master data. Cannot save cost center.");
      }
    };
    run();
  }, []);

  // react to row/action changes
  useEffect(() => {
    if (action === "new") {
      setForm(() => emptyForm());
      return;
    }
    setForm(rowToForm(row));
  }, [row, action]);

  // server source of truth for edit
  useEffect(() => {
    const run = async () => {
      if (action !== "edit") return;
      const id = String(row?.ccUuid || form.ccUuid || "").trim();
      if (!id) return;

      try {
        setLoading(true);
        const fresh = await getCostCenter(id);
        setForm(mapCostCenter(fresh));
      } catch (e: any) {
        toast.error(e?.message || "Failed to load cost center.");
      } finally {
        setLoading(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, row?.ccUuid]);

  const noMasterData =
    missing.departments || missing.currencies || missing.types || missing.groups;

  const requiredSelected =
    String(form.linkedDepartment || "").trim() &&
    String(form.currency || "").trim() &&
    String(form.costCenterType || "").trim() &&
    String(form.costGroup || "").trim();

  const canSave =
    !loading &&
    !noMasterData &&
    !!requiredSelected &&
    !!String(form.costCenterCode || "").trim() &&
    !!String(form.costCenterName || "").trim();

  const fields: DynamicField[] = useMemo(
    () => [
      { type: "header", name: "h1", label: "Cost Center Master", col: 12 },

      { name: "costCenterCode", label: "Code", type: "text", col: 3, value: form.costCenterCode || "", required: true },
      { name: "costCenterName", label: "Name", type: "text", col: 6, value: form.costCenterName || "", required: true },

      {
        name: "costCenterType",
        label: "Type",
        type: "select",
        col: 3,
        value: (form.costCenterType || "") as any,
        options: typeOpts.length ? typeOpts : [{ label: "No Values found", value: "" }],
        required: true,
      },

      {
        name: "costGroup",
        label: "Group",
        type: "select",
        col: 4,
        value: (form.costGroup || "") as any,
        options: groupOpts.length ? groupOpts : [{ label: "No Values found", value: "" }],
        required: true,
      },

      {
        name: "linkedDepartment",
        label: "Department",
        type: "select",
        col: 4,
        value: (form.linkedDepartment || "") as any,
        options: deptOpts.length ? deptOpts : [{ label: "No Values found", value: "" }],
        required: true,
      },

      {
        name: "currency",
        label: "Currency",
        type: "select",
        col: 2,
        value: (form.currency || "") as any,
        options: currencyOpts.length ? currencyOpts : [{ label: "No Values found", value: "" }],
        required: true,
      },

      { name: "annualBudget", label: "Annual Budget", type: "number", col: 2, value: (form.annualBudget ?? "") as any },
      { name: "validFrom", label: "Valid From", type: "date", col: 3, value: (form.validFrom ?? "") as any },
      { name: "validTo", label: "Valid To", type: "date", col: 3, value: (form.validTo ?? "") as any },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 3,
        value: (form.status || "active") as any,
        options: [
          { label: "Active", value: "active" },
          { label: "On Hold", value: "on-hold" },
          { label: "Inactive", value: "inactive" },
        ],
      },

      { name: "remarks", label: "Remarks", type: "textarea", col: 12, value: (form.remarks ?? "") as any },
    ],
    [form, deptOpts, currencyOpts, typeOpts, groupOpts],
  );

  const onChange = (name: string, value: FieldValue) =>
    setForm((p) => ({ ...p, [name]: value as any }));

  const save = async () => {
    if (noMasterData) {
      if (missing.departments) toastOnce("deps_save", "No Departments found. Add items in Org Masters → Departments.");
      if (missing.currencies) toastOnce("curs_save", "No Currencies found. Add items in Org Masters → Currencies.");
      if (missing.types) toastOnce("types_save", "No Cost Center Types found. Add items in Org Masters → Cost Center Types.");
      if (missing.groups) toastOnce("groups_save", "No Cost Center Groups found. Add items in Org Masters → Cost Center Groups.");
      return;
    }

    if (!String(form.costCenterCode || "").trim()) return toast.error("Code required.");
    if (!String(form.costCenterName || "").trim()) return toast.error("Name required.");

    if (!String(form.costCenterType || "").trim()) return toast.error("Type required.");
    if (!String(form.costGroup || "").trim()) return toast.error("Group required.");
    if (!String(form.linkedDepartment || "").trim()) return toast.error("Department required.");
    if (!String(form.currency || "").trim()) return toast.error("Currency required.");

    try {
      setLoading(true);
      const saved = await upsertCostCenter(form, action);
      toast.success(`Cost center saved: ${saved.costCenterCode}`);
      onClose?.();
    } catch (e: any) {
      toast.error(e?.message || "Save failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <Card className="p-4 md:p-6 rounded-none border bg-[hsl(var(--card))]">
        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-6 gap-3">
          <Button
            variant="outline"
            className="rounded-none btn-pressable"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            className="rounded-none btn-pressable"
            onClick={save}
            disabled={!canSave}
            title={
              noMasterData
                ? "Missing master data (Departments/Currencies/Types/Groups). Add items in Org Masters."
                : !requiredSelected
                  ? "Select Type, Group, Department, Currency."
                  : ""
            }
          >
            {loading ? "Saving…" : "Save"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

(CostCenterForm as any).formMeta = formMeta;
