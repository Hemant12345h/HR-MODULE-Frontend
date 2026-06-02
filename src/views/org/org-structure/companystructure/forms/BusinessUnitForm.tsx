// erp-frontend\src\views\org\org-structure\companystructure\forms\BusinessUnitForm.tsx

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { FieldValue } from "@/compos/DynamicForms/inputs/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { RowData } from "@/compos/DataTablePro/types";
import { toast } from "react-toastify";
import { joinFileUrl, stripFileUrl } from "@/lib/files";

import { http, unwrap, apiErrMsg } from "@/api/http";

import type {
  BusinessUnitView,
  UpsertBusinessUnitRequest,
} from "../org.types";
import { buildBusinessUnitFields } from "../businessunit.fields";

export const formMeta = {
  title: "Business Unit",
  subtitle: "Add / update unit details + geography + module scope.",
};

const API_PREFIX = "/org";

/* ---------------- helpers ---------------- */

function asString(v: any): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v[0] ? String(v[0]) : "";
  if (typeof v === "object") {
    if ("url" in v) return String((v as any).url ?? "");
    if ("value" in v) return String((v as any).value ?? "");
    return "";
  }
  return String(v);
}

function optNull(v: any): string | null | undefined {
  const s = asString(v).trim();
  if (s === "") return undefined; // omit
  return s;
}

function optNullOrNull(v: any): string | null {
  const s = asString(v).trim();
  return s === "" ? null : s;
}

/** view -> UI form (keep snake_case, but logo_doc_url becomes full url for display) */
function viewToForm(v?: Partial<BusinessUnitView> | null): BusinessUnitView & { logo_doc_url?: any } {
  const b = (v ?? {}) as Partial<BusinessUnitView>;

  return {
    bu_uuid: b.bu_uuid || "",
    tenant_id: b.tenant_id ?? null,

    unit_code: b.unit_code || "",
    unit_name: b.unit_name || "",
    unit_short_name: b.unit_short_name ?? null,
    internal_ref: b.internal_ref ?? null,

    parent_bu_uuid: b.parent_bu_uuid ?? null,

    business_line: b.business_line ?? null,
    region: b.region ?? null,
    country: b.country ?? null,
    timezone: b.timezone ?? null,
    currency: b.currency ?? null,
    go_live_date: b.go_live_date ?? null,

    official_email: b.official_email ?? null,
    official_phone: b.official_phone ?? null,

    unit_head: b.unit_head ?? null,
    unit_head_email: b.unit_head_email ?? null,
    unit_head_phone: b.unit_head_phone ?? null,

    address1: b.address1 ?? null,
    address2: b.address2 ?? null,
    city: b.city ?? null,
    state: b.state ?? null,
    pincode: b.pincode ?? null,
    address_country: b.address_country ?? null,

    status: (b.status ?? "active") as any,

    hr_enabled: !!b.hr_enabled,
    payroll_enabled: !!b.payroll_enabled,
    attendance_enabled: !!b.attendance_enabled,

    logo_doc_url: b.logo_doc_url ? joinFileUrl(b.logo_doc_url) : null,
    notes: b.notes ?? null,

    cby_name: b.cby_name ?? null,
    cdt: b.cdt || new Date().toISOString(),
    uby_name: b.uby_name ?? null,
    udt: b.udt || new Date().toISOString(),
    dby_name: b.dby_name ?? null,
    ddt: b.ddt ?? null,
  } as any;
}

/* ---------------- local API calls (NO org.api.ts) ---------------- */

async function apiListBusinessUnits(): Promise<BusinessUnitView[]> {
  try {
    const res = await http.get(`${API_PREFIX}/business-units`);
    return unwrap<BusinessUnitView[]>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function apiGetBusinessUnit(bu_uuid: string): Promise<BusinessUnitView> {
  try {
    const res = await http.get(`${API_PREFIX}/business-units/${encodeURIComponent(bu_uuid)}`);
    return unwrap<BusinessUnitView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function apiUpsertBusinessUnit(bu_uuid: string | undefined, fd: FormData): Promise<BusinessUnitView> {
  try {
    // IMPORTANT: keep multipart boundary
    const cfg = { headers: { "Content-Type": undefined as any } };

    if (!bu_uuid) {
      const res = await http.post(`${API_PREFIX}/business-units`, fd, cfg as any);
      return unwrap<BusinessUnitView>(res as any);
    }

    const res = await http.put(`${API_PREFIX}/business-units/${encodeURIComponent(bu_uuid)}`, fd, cfg as any);
    return unwrap<BusinessUnitView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ========================================================= */

export default function BusinessUnitForm({
  row,
  action,
  onClose,
}: {
  row?: RowData | null;
  action?: "new" | "edit";
  onClose?: () => void;
}) {
  const buUUIDFromRow = ((row as any)?.bu_uuid || (row as any)?.buId || "") as string;

  const [form, setForm] = useState<BusinessUnitView & { logo_doc_url?: any }>(() =>
    viewToForm((row as any) ?? null)
  );

  const initialLogoKeyRef = useRef<string>("");

  const [allUnits, setAllUnits] = useState<BusinessUnitView[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);

  // load full BU on edit (fresh + complete)
  useEffect(() => {
    let alive = true;

    (async () => {
      if (action !== "edit" || !buUUIDFromRow) return;

      try {
        setLoadingEdit(true);
        const v = await apiGetBusinessUnit(buUUIDFromRow);
        if (!alive) return;

        const next = viewToForm(v);
        setForm(next);

        initialLogoKeyRef.current = stripFileUrl(asString(v.logo_doc_url ?? "")) || "";
      } catch (e: any) {
        toast.error(e?.message || "Failed to load business unit");
      } finally {
        if (alive) setLoadingEdit(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [action, buUUIDFromRow]);

  // when creating new
  useEffect(() => {
    if (action === "new") {
      setForm((p) => ({
        ...viewToForm(null),
        status: "active",
        // keep any tenant_id if needed later
        tenant_id: p.tenant_id ?? null,
      }));
      initialLogoKeyRef.current = "";
    }
  }, [action]);

  // load units for parent dropdown
  useEffect(() => {
    let alive = true;
    setLoadingUnits(true);

    (async () => {
      try {
        const list = await apiListBusinessUnits();
        if (alive) setAllUnits(list);
      } catch (e: any) {
        toast.error(e?.message || "Failed to load business units");
      } finally {
        if (alive) setLoadingUnits(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const parentOptions = useMemo(() => {
    const self = (form.bu_uuid || "").toLowerCase();
    return allUnits
      .filter((u) => u.bu_uuid && u.bu_uuid.toLowerCase() !== self)
      .map((u) => ({
        label: `${u.unit_name} (${u.unit_code})`,
        value: u.bu_uuid,
      }));
  }, [allUnits, form.bu_uuid]);

  const fields = useMemo(
    () => buildBusinessUnitFields(form, parentOptions, { loadingUnits }),
    [form, parentOptions, loadingUnits]
  );

  const onChange = (name: string, value: FieldValue) =>
    setForm((p) => {
      const next = { ...(p as any), [name]: value as any } as any;

      // logo_doc_url: keep File as-is, string => joined url, null => delete
      if (name === "logo_doc_url") {
        const v: any = value as any;
        if (v instanceof File) next.logo_doc_url = v;
        else if (v === null) next.logo_doc_url = null;
        else next.logo_doc_url = joinFileUrl(asString(v));
      }

      // combo for parent: "" => null
      if (name === "parent_bu_uuid") {
        const s = asString(value).trim();
        next.parent_bu_uuid = s === "" ? null : s;
      }

      return next;
    });

  const clear = () =>
    setForm((p) => ({
      ...p,
      unit_code: "",
      unit_name: "",
      unit_short_name: null,
      internal_ref: null,
      business_line: null,
      region: null,
      notes: null,
      logo_doc_url: null,
      parent_bu_uuid: null,
    }));

  const save = async () => {
    try {
      setSaveBusy(true);

      const logoVal: any = (form as any).logo_doc_url;

      // build DTO exactly as backend expects (snake_case)
      const dto: UpsertBusinessUnitRequest = {
        unit_code: asString(form.unit_code).trim(),
        unit_name: asString(form.unit_name).trim(),

        unit_short_name: optNullOrNull(form.unit_short_name),
        internal_ref: optNullOrNull(form.internal_ref),

        // IMPORTANT: repo sets parent every time -> always send null or uuid
        parent_bu_uuid: (asString(form.parent_bu_uuid).trim() || "") === "" ? null : asString(form.parent_bu_uuid).trim(),

        business_line: optNullOrNull(form.business_line),
        region: optNullOrNull(form.region),
        country: optNullOrNull(form.country),
        timezone: optNullOrNull(form.timezone),
        currency: optNullOrNull(form.currency),

        go_live_date: optNullOrNull(form.go_live_date),

        official_email: optNullOrNull(form.official_email),
        official_phone: optNullOrNull(form.official_phone),

        unit_head: optNullOrNull(form.unit_head),
        unit_head_email: optNullOrNull(form.unit_head_email),
        unit_head_phone: optNullOrNull(form.unit_head_phone),

        address1: optNullOrNull(form.address1),
        address2: optNullOrNull(form.address2),
        city: optNullOrNull(form.city),
        state: optNullOrNull(form.state),
        pincode: optNullOrNull(form.pincode),
        address_country: optNullOrNull(form.address_country),

        status: (form.status ?? "active") as any,

        hr_enabled: !!form.hr_enabled,
        payroll_enabled: !!form.payroll_enabled,
        attendance_enabled: !!form.attendance_enabled,

        notes: optNullOrNull(form.notes),
      };

      // logo rules:
      // - File => upload part only (omit logo_doc_url)
      // - null => delete => send logo_doc_url: null
      // - string unchanged => omit (keep existing)
      // - string empty => delete => send null
      if (logoVal instanceof File) {
        // omit dto.logo_doc_url
      } else {
        const currentKey = stripFileUrl(asString(logoVal));
        const initialKey = initialLogoKeyRef.current || "";

        if (!currentKey) {
          // delete
          (dto as any).logo_doc_url = null;
        } else if (currentKey === initialKey) {
          // keep -> omit
        } else {
          // normally we don't set arbitrary key from UI; keep safest: omit
          // (backend will keep old unless a file is uploaded or delete requested)
        }
      }

      const fd = new FormData();
      fd.append("data", JSON.stringify(dto));
      if (logoVal instanceof File) fd.append("logoDoc", logoVal);

      const saved = await apiUpsertBusinessUnit(form.bu_uuid || undefined, fd);

      toast.success(`Unit saved: ${saved.unit_code}`);
      onClose?.();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaveBusy(false);
    }
  };

  if (loadingEdit) {
    return <div className="p-4 text-sm text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="p-4 md:p-6">
      <Card className="p-4 md:p-6 rounded-none">
        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-6 gap-3">
          <Button
            variant="outline"
            className="rounded-none btn-pressable"
            onClick={clear}
            disabled={saveBusy}
          >
            Clear
          </Button>

          <Button
            variant="outline"
            className="rounded-none btn-pressable"
            onClick={onClose}
            disabled={saveBusy}
          >
            Cancel
          </Button>

          <Button
            className="rounded-none btn-pressable"
            onClick={save}
            disabled={saveBusy}
          >
            {saveBusy ? "Saving..." : "Save Unit"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

(BusinessUnitForm as any).formMeta = formMeta;
