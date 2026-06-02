// erp-frontend/src/views/org/org-structure/branches/forms/BranchForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";
import { toast } from "react-toastify";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { BusinessUnitView } from "../../companystructure/org.types";

export const formMeta = {
  title: "Branch",
  subtitle: "Create / update Branch under a Business Unit.",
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

/* ---------------- backend-aligned (snake_case) local types ---------------- */

type BranchView = {
  br_uuid: string;
  bu_uuid: string;

  branch_code: string;
  branch_name: string;
  branch_short_name?: string | null;
  branch_type?: string | null;

  region?: string | null;
  country?: string | null;
  timezone?: string | null;
  currency?: string | null;

  email?: string | null;
  phone?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  address_country?: string | null;
  pincode?: string | null;

  manager?: string | null;
  manager_email?: string | null;
  manager_phone?: string | null;

  lat?: number | null;
  lng?: number | null;

  status?: "active" | "on-hold" | "inactive" | string;
  notes?: string | null;

  cby_name?: string | null;
  uby_name?: string | null;
  dby_name?: string | null;
  cdt?: string | null;
  udt?: string | null;
  ddt?: string | null;
};

type BranchUI = {
  branchId: string; // br_uuid
  buId: string; // bu_uuid

  branchCode: string;
  branchName: string;
  branchShortName?: string;
  branchType?: string;

  region?: string;
  country?: string;
  timezone?: string;
  currency?: string;

  email?: string;
  phone?: string;

  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  addressCountry?: string;
  pincode?: string;

  manager?: string;
  managerEmail?: string;
  managerPhone?: string;

  lat?: number;
  lng?: number;

  status?: string;
  notes?: string;

  cbyName?: string;
  ubyName?: string;
  dbyName?: string;
  cdt?: string;
  udt?: string;
  ddt?: string;
};

function strOrUndef(v: any): string | undefined {
  const s = String(v ?? "").trim();
  return s ? s : undefined;
}
function numOrUndef(v: any): number | undefined {
  if (v === null || v === undefined || v === "") return undefined;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : undefined;
}

function mapBranch(b: BranchView): BranchUI {
  return {
    branchId: String(b?.br_uuid ?? ""),
    buId: String(b?.bu_uuid ?? ""),

    branchCode: b?.branch_code ?? "",
    branchName: b?.branch_name ?? "",
    branchShortName: (b?.branch_short_name ?? "") || "",
    branchType: (b?.branch_type ?? "branch") || "branch",

    region: (b?.region ?? "") || "",
    country: (b?.country ?? "") || "",
    timezone: (b?.timezone ?? "") || "",
    currency: (b?.currency ?? "") || "",

    email: (b?.email ?? "") || "",
    phone: (b?.phone ?? "") || "",

    address1: (b?.address1 ?? "") || "",
    address2: (b?.address2 ?? "") || "",
    city: (b?.city ?? "") || "",
    state: (b?.state ?? "") || "",
    addressCountry: (b?.address_country ?? "") || "",
    pincode: (b?.pincode ?? "") || "",

    manager: (b?.manager ?? "") || "",
    managerEmail: (b?.manager_email ?? "") || "",
    managerPhone: (b?.manager_phone ?? "") || "",

    lat: b?.lat ?? undefined,
    lng: b?.lng ?? undefined,

    status: (b?.status ?? "active") as any,
    notes: (b?.notes ?? "") || "",

    cbyName: (b?.cby_name ?? undefined) || undefined,
    ubyName: (b?.uby_name ?? undefined) || undefined,
    dbyName: (b?.dby_name ?? undefined) || undefined,
    cdt: (b?.cdt ?? undefined) || undefined,
    udt: (b?.udt ?? undefined) || undefined,
    ddt: (b?.ddt ?? undefined) || undefined,
  };
}

function branchPayload(p: Partial<BranchUI>) {
  return {
    bu_uuid: strOrUndef(p.buId) || "",

    branch_code: strOrUndef(p.branchCode) || "",
    branch_name: strOrUndef(p.branchName) || "",
    branch_short_name: strOrUndef(p.branchShortName),
    branch_type: strOrUndef(p.branchType),

    region: strOrUndef(p.region),
    country: strOrUndef(p.country),
    timezone: strOrUndef(p.timezone),
    currency: strOrUndef(p.currency),

    email: strOrUndef(p.email),
    phone: strOrUndef(p.phone),

    address1: strOrUndef(p.address1),
    address2: strOrUndef(p.address2),
    city: strOrUndef(p.city),
    state: strOrUndef(p.state),
    address_country: strOrUndef(p.addressCountry),
    pincode: strOrUndef(p.pincode),

    manager: strOrUndef(p.manager),
    manager_email: strOrUndef(p.managerEmail),
    manager_phone: strOrUndef(p.managerPhone),

    lat: numOrUndef(p.lat),
    lng: numOrUndef(p.lng),

    status: strOrUndef(p.status),
    notes: strOrUndef(p.notes),
  };
}

/* ---------------- local APIs ---------------- */

async function listBusinessUnits(): Promise<BusinessUnitView[]> {
  return get<BusinessUnitView[]>(`${API_PREFIX}/business-units`);
}

async function upsertBranch(
  payload: Partial<BranchUI>,
  action: "new" | "edit"
): Promise<BranchUI> {
  const id = String(payload.branchId ?? "").trim(); // br_uuid
  const isNew = action === "new" || !id; // ✅ action wins

  const url = `${API_PREFIX}/branches${isNew ? "" : `/${encodeURIComponent(id)}`}`;
  const saved = await (isNew ? post : put)<BranchView>(url, branchPayload(payload));
  return mapBranch(saved);
}

/* ---------------- row mapping (prevents stale id bugs) ---------------- */

function emptyForm(): BranchUI {
  return {
    branchId: "",
    buId: "",

    branchCode: "",
    branchName: "",
    branchShortName: "",
    branchType: "branch",

    region: "",
    country: "",
    timezone: "",
    currency: "",

    email: "",
    phone: "",

    address1: "",
    address2: "",
    city: "",
    state: "",
    addressCountry: "",
    pincode: "",

    manager: "",
    managerEmail: "",
    managerPhone: "",

    lat: undefined,
    lng: undefined,

    status: "active",
    notes: "",
  };
}

function rowToForm(row?: RowData | null): BranchUI {
  if (!row) return emptyForm();
  const r: any = row;

  return {
    branchId: String(r.branchId ?? r.br_uuid ?? ""), // ✅ br_uuid
    buId: String(r.buId ?? r.bu_uuid ?? ""), // ✅ bu_uuid

    branchCode: String(r.branchCode ?? r.branch_code ?? ""),
    branchName: String(r.branchName ?? r.branch_name ?? ""),
    branchShortName: String(r.branchShortName ?? r.branch_short_name ?? ""),
    branchType: String(r.branchType ?? r.branch_type ?? "branch"),

    region: String(r.region ?? ""),
    country: String(r.country ?? ""),
    timezone: String(r.timezone ?? ""),
    currency: String(r.currency ?? ""),

    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),

    address1: String(r.address1 ?? ""),
    address2: String(r.address2 ?? ""),
    city: String(r.city ?? ""),
    state: String(r.state ?? ""),
    addressCountry: String(r.addressCountry ?? r.address_country ?? ""),
    pincode: String(r.pincode ?? ""),

    manager: String(r.manager ?? ""),
    managerEmail: String(r.managerEmail ?? r.manager_email ?? ""),
    managerPhone: String(r.managerPhone ?? r.manager_phone ?? ""),

    lat: r.lat ?? undefined,
    lng: r.lng ?? undefined,

    status: String(r.status ?? "active"),
    notes: String(r.notes ?? ""),
  };
}

/* ---------------- component ---------------- */

export default function BranchForm({
  row,
  action = "new",
  onClose,
}: {
  row?: RowData | null;
  action?: "new" | "edit";
  onClose?: () => void;
}) {
  const [units, setUnits] = useState<BusinessUnitView[]>([]);
  const [form, setForm] = useState<BranchUI>(() => rowToForm(row));

  // load BU list (only once)
  useEffect(() => {
    listBusinessUnits()
      .then((u) => {
        setUnits(u);

        // ✅ auto-select first BU for NEW form
        if (action === "new") {
          setForm((p) => ({
            ...p,
            branchId: "", // force create
            buId: String(p.buId || u[0]?.bu_uuid || ""),
          }));
        }
      })
      .catch((e: any) => toast.error(e?.message || "Failed to load business units."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // react to row/action changes (NO spreading row blindly)
  useEffect(() => {
    if (action === "new") {
      setForm((prev) => {
        const buKeep = String(prev.buId || "");
        const next = emptyForm();
        next.buId = buKeep; // keep selected BU
        next.branchId = ""; // ✅ force POST
        return next;
      });
      return;
    }
    setForm(rowToForm(row));
  }, [row, action]);

  const unitOptions = useMemo(
    () =>
      units.map((u) => ({
        label: `${u.unit_name} (${u.unit_code})`,
        value: u.bu_uuid, // UUID
      })),
    [units]
  );

  const fields: DynamicField[] = [
    {
      name: "buId",
      label: "Business Unit",
      type: "select",
      col: 6,
      value: (form.buId || "") as any,
      options: unitOptions,
      required: true,
    },

    { name: "branchCode", label: "Branch Code", type: "text", col: 3, value: form.branchCode || "", required: true },
    { name: "branchName", label: "Branch Name", type: "text", col: 6, value: form.branchName || "", required: true },
    { name: "branchShortName", label: "Short Name", type: "text", col: 3, value: form.branchShortName || "" },

    {
      name: "branchType",
      label: "Branch Type",
      type: "select",
      col: 4,
      value: (form.branchType || "branch") as any,
      options: [
        { label: "HQ", value: "hq" },
        { label: "Branch", value: "branch" },
        { label: "Office", value: "office" },
        { label: "Site", value: "site" },
        { label: "Warehouse", value: "warehouse" },
        { label: "Yard", value: "yard" },
        { label: "Terminal", value: "terminal" },
      ],
    },
    { name: "region", label: "Region", type: "text", col: 4, value: form.region || "" },
    { name: "country", label: "Ops Country", type: "text", col: 4, value: form.country || "" },

    { name: "timezone", label: "Time Zone", type: "text", col: 4, value: form.timezone || "" },
    { name: "currency", label: "Currency", type: "text", col: 4, value: form.currency || "" },
    {
      name: "status",
      label: "Status",
      type: "select",
      col: 4,
      value: (form.status || "active") as any,
      options: [
        { label: "Active", value: "active" },
        { label: "On Hold", value: "on-hold" },
        { label: "Inactive", value: "inactive" },
      ],
    },

    { name: "email", label: "Branch Email", type: "email", col: 6, value: form.email || "" },
    { name: "phone", label: "Branch Phone", type: "text", col: 6, value: form.phone || "" },

    { name: "address1", label: "Address Line 1", type: "text", col: 6, value: form.address1 || "" },
    { name: "address2", label: "Address Line 2", type: "text", col: 6, value: form.address2 || "" },

    { name: "city", label: "City", type: "text", col: 3, value: form.city || "" },
    { name: "state", label: "State", type: "text", col: 3, value: form.state || "" },
    { name: "addressCountry", label: "Country (Address)", type: "text", col: 3, value: form.addressCountry || "" },
    { name: "pincode", label: "Pincode", type: "text", col: 3, value: form.pincode || "" },

    { name: "manager", label: "Branch Manager", type: "text", col: 4, value: form.manager || "" },
    { name: "managerEmail", label: "Manager Email", type: "email", col: 4, value: form.managerEmail || "" },
    { name: "managerPhone", label: "Manager Phone", type: "text", col: 4, value: form.managerPhone || "" },

    { name: "lat", label: "Latitude", type: "number", col: 3, value: ((form.lat ?? "") as any) },
    { name: "lng", label: "Longitude", type: "number", col: 3, value: ((form.lng ?? "") as any) },

    { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes || "" },
  ];

  const onChange = (name: string, value: FieldValue) =>
    setForm((p) => ({ ...p, [name]: value as any }));

  const save = async () => {
    if (!String(form.buId || "")) return toast.error("Select Business Unit.");
    if (!String(form.branchCode || "").trim()) return toast.error("Branch Code required.");
    if (!String(form.branchName || "").trim()) return toast.error("Branch Name required.");

    try {
      const saved = await upsertBranch(form, action);
      toast.success(`Branch saved: ${saved.branchCode}`);
      onClose?.();
    } catch (e: any) {
      toast.error(e?.message || "Save failed.");
    }
  };

  return (
    <div className="p-4 md:p-6">
      <Card className="p-4 md:p-6 rounded-none">
        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-6 gap-3">
          <Button
            variant="outline"
            className="rounded-none btn-pressable"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button className="rounded-none btn-pressable" onClick={save}>
            Save Branch
          </Button>
        </div>
      </Card>
    </div>
  );
}

(BranchForm as any).formMeta = formMeta;
