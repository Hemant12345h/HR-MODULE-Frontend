// erp-frontend/src/views/org/org-structure/branches/forms/LocationForm.tsx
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
  title: "Location",
  subtitle: "Create / update Location under a Branch.",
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

/* ---------------- backend-aligned local types (snake_case) ---------------- */

type BranchView = {
  br_uuid: string;
  bu_uuid: string;

  branch_code: string;
  branch_name: string;
  branch_short_name?: string | null;
  branch_type?: string | null;
};

type BranchUI = {
  branchId: string; // br_uuid
  buId: string; // bu_uuid
  branchCode: string;
  branchName: string;
  branchShortName?: string;
  branchType?: string;
};

type LocationView = {
  loc_uuid: string;
  br_uuid: string;

  location_code: string;
  location_name: string;
  location_type?: string | null;

  email?: string | null;
  phone?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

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

type LocationUI = {
  locationId: string; // loc_uuid
  branchId: string; // br_uuid

  locationCode: string;
  locationName: string;
  locationType?: string;

  email?: string;
  phone?: string;

  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;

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
  };
}

function locationPayload(p: Partial<LocationUI>) {
  return {
    br_uuid: strOrUndef(p.branchId) || "",

    location_code: strOrUndef(p.locationCode) || "",
    location_name: strOrUndef(p.locationName) || "",
    location_type: strOrUndef(p.locationType),

    email: strOrUndef(p.email),
    phone: strOrUndef(p.phone),

    address1: strOrUndef(p.address1),
    address2: strOrUndef(p.address2),
    city: strOrUndef(p.city),
    state: strOrUndef(p.state),
    country: strOrUndef(p.country),
    pincode: strOrUndef(p.pincode),

    lat: numOrUndef(p.lat),
    lng: numOrUndef(p.lng),

    status: strOrUndef(p.status),
    notes: strOrUndef(p.notes),
  };
}

function mapLocation(l: LocationView): LocationUI {
  return {
    locationId: String(l?.loc_uuid ?? ""),
    branchId: String(l?.br_uuid ?? ""),

    locationCode: l?.location_code ?? "",
    locationName: l?.location_name ?? "",
    locationType: (l?.location_type ?? "office") || "office",

    email: (l?.email ?? "") || "",
    phone: (l?.phone ?? "") || "",

    address1: (l?.address1 ?? "") || "",
    address2: (l?.address2 ?? "") || "",
    city: (l?.city ?? "") || "",
    state: (l?.state ?? "") || "",
    country: (l?.country ?? "") || "",
    pincode: (l?.pincode ?? "") || "",

    lat: l?.lat ?? undefined,
    lng: l?.lng ?? undefined,

    status: (l?.status ?? "active") as any,
    notes: (l?.notes ?? "") || "",

    cbyName: (l?.cby_name ?? undefined) || undefined,
    ubyName: (l?.uby_name ?? undefined) || undefined,
    dbyName: (l?.dby_name ?? undefined) || undefined,
    cdt: (l?.cdt ?? undefined) || undefined,
    udt: (l?.udt ?? undefined) || undefined,
    ddt: (l?.ddt ?? undefined) || undefined,
  };
}

/* ---------------- local APIs ---------------- */

async function listBusinessUnits(): Promise<BusinessUnitView[]> {
  return get<BusinessUnitView[]>(`${API_PREFIX}/business-units`);
}

async function listBranchesByBU(buUUID: string): Promise<BranchUI[]> {
  const rows = await get<BranchView[]>(`${API_PREFIX}/branches`, {
    params: { bu_uuid: buUUID },
  });
  return (rows || []).map(mapBranch);
}

async function listAllBranches(): Promise<BranchUI[]> {
  const units = await listBusinessUnits();
  if (!units?.length) return [];
  const all = await Promise.all(units.map((u) => listBranchesByBU(String(u.bu_uuid))));
  return all.flat();
}

async function upsertLocation(
  payload: Partial<LocationUI>,
  action: "new" | "edit"
): Promise<LocationUI> {
  const id = String(payload.locationId ?? "").trim(); // loc_uuid
  const isNew = action === "new" || !id; // ✅ action wins

  const url = `${API_PREFIX}/locations${isNew ? "" : `/${encodeURIComponent(id)}`}`;
  const saved = await (isNew ? post : put)<LocationView>(url, locationPayload(payload));
  return mapLocation(saved);
}

/* ---------------- row mapping (prevents stale id bugs) ---------------- */

function emptyForm(defaultBranchId = ""): LocationUI {
  return {
    locationId: "",
    branchId: String(defaultBranchId || ""),

    locationCode: "",
    locationName: "",
    locationType: "office",

    email: "",
    phone: "",

    address1: "",
    address2: "",
    city: "",
    state: "",
    country: "",
    pincode: "",

    lat: undefined,
    lng: undefined,

    status: "active",
    notes: "",
  };
}

function rowToForm(row?: RowData | null, defaultBranchId = ""): LocationUI {
  if (!row) return emptyForm(defaultBranchId);
  const r: any = row;

  return {
    locationId: String(r.locationId ?? r.loc_uuid ?? ""), // ✅ loc_uuid
    branchId: String(r.branchId ?? r.br_uuid ?? defaultBranchId ?? ""),

    locationCode: String(r.locationCode ?? r.location_code ?? ""),
    locationName: String(r.locationName ?? r.location_name ?? ""),
    locationType: String(r.locationType ?? r.location_type ?? "office"),

    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),

    address1: String(r.address1 ?? ""),
    address2: String(r.address2 ?? ""),
    city: String(r.city ?? ""),
    state: String(r.state ?? ""),
    country: String(r.country ?? ""),
    pincode: String(r.pincode ?? ""),

    lat: r.lat ?? undefined,
    lng: r.lng ?? undefined,

    status: String(r.status ?? "active"),
    notes: String(r.notes ?? ""),
  };
}

/* ---------------- component ---------------- */

export default function LocationForm({
  row,
  action = "new",
  defaultBranchId = "",
  onClose,
}: {
  row?: RowData | null;
  action?: "new" | "edit";
  defaultBranchId?: string;
  onClose?: () => void;
}) {
  const [branches, setBranches] = useState<BranchUI[]>([]);
  const [form, setForm] = useState<LocationUI>(() => rowToForm(row, defaultBranchId));

  // load branch list
  useEffect(() => {
    listAllBranches()
      .then((b) => {
        setBranches(b);

        // ✅ choose a branch for NEW record
        if (action === "new") {
          setForm((p) => ({
            ...p,
            locationId: "", // force create
            branchId: String(p.branchId || defaultBranchId || b[0]?.branchId || ""),
          }));
        }
      })
      .catch((e: any) => toast.error(e?.message || "Failed to load branches."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultBranchId]);

  // react to row/action changes (NO spreading row blindly)
  useEffect(() => {
    if (action === "new") {
      setForm((prev) => {
        const brKeep = String(prev.branchId || defaultBranchId || "");
        const next = emptyForm(brKeep);
        next.locationId = ""; // ✅ force POST
        return next;
      });
      return;
    }
    setForm(rowToForm(row, defaultBranchId));
  }, [row, action, defaultBranchId]);

  const branchOptions = useMemo(
    () => branches.map((b) => ({ label: `${b.branchName} (${b.branchCode})`, value: b.branchId })),
    [branches]
  );

  const fields: DynamicField[] = [
    {
      name: "branchId",
      label: "Branch",
      type: "select",
      col: 6,
      value: (form.branchId || "") as any,
      options: branchOptions,
      required: true,
    },

    { name: "locationCode", label: "Location Code", type: "text", col: 3, value: form.locationCode || "", required: true },
    { name: "locationName", label: "Location Name", type: "text", col: 6, value: form.locationName || "", required: true },
    {
      name: "locationType",
      label: "Location Type",
      type: "select",
      col: 3,
      value: (form.locationType || "office") as any,
      options: [
        { label: "Office", value: "office" },
        { label: "Site", value: "site" },
        { label: "Warehouse", value: "warehouse" },
        { label: "Yard", value: "yard" },
        { label: "Terminal", value: "terminal" },
        { label: "Plant", value: "plant" },
        { label: "Port", value: "port" },
      ],
    },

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
    { name: "email", label: "Location Email", type: "email", col: 6, value: form.email || "" },
    { name: "phone", label: "Location Phone", type: "text", col: 3, value: form.phone || "" },

    { name: "address1", label: "Address Line 1", type: "text", col: 6, value: form.address1 || "" },
    { name: "address2", label: "Address Line 2", type: "text", col: 6, value: form.address2 || "" },

    { name: "city", label: "City", type: "text", col: 3, value: form.city || "" },
    { name: "state", label: "State", type: "text", col: 3, value: form.state || "" },
    { name: "country", label: "Country", type: "text", col: 3, value: form.country || "" },
    { name: "pincode", label: "Pincode", type: "text", col: 3, value: form.pincode || "" },

    { name: "lat", label: "Latitude", type: "number", col: 3, value: ((form.lat ?? "") as any) },
    { name: "lng", label: "Longitude", type: "number", col: 3, value: ((form.lng ?? "") as any) },

    { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes || "" },
  ];

  const onChange = (name: string, value: FieldValue) =>
    setForm((p) => ({ ...p, [name]: value as any }));

  const save = async () => {
    if (!String(form.branchId || "")) return toast.error("Select Branch.");
    if (!String(form.locationCode || "").trim()) return toast.error("Location Code required.");
    if (!String(form.locationName || "").trim()) return toast.error("Location Name required.");

    try {
      const saved = await upsertLocation(form, action);
      toast.success(`Location saved: ${saved.locationCode}`);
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
          <Button variant="outline" className="rounded-none btn-pressable" onClick={onClose}>
            Cancel
          </Button>
          <Button className="rounded-none btn-pressable" onClick={save}>
            Save Location
          </Button>
        </div>
      </Card>
    </div>
  );
}

(LocationForm as any).formMeta = formMeta;
