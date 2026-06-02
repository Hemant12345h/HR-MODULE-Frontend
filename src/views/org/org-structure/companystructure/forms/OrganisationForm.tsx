"use client";

import { useEffect, useMemo, useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { joinFileUrl, stripFileUrl } from "@/lib/files";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { AxiosRequestConfig } from "axios";

import type { OrganisationView, UpsertOrganisationRequest } from "../org.types";

export const formMeta = {
  title: "Update Organisation",
  subtitle: "Company profile + legal + address + docs.",
};

const API_PREFIX = "/org";

async function apiGetOrganisation(): Promise<OrganisationView> {
  try {
    const res = await http.get(`${API_PREFIX}/organisations/me`);
    return unwrap<OrganisationView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function apiUpdateOrganisation(fd: FormData): Promise<OrganisationView> {
  const config: AxiosRequestConfig = { headers: { "Content-Type": undefined as any } };
  try {
    const res = await http.put(`${API_PREFIX}/organisations/me`, fd, config);
    return unwrap<OrganisationView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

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

function optString(v: any): string | undefined {
  const s = asString(v).trim();
  return s === "" ? undefined : s;
}

type OrgFormState = OrganisationView & {
  // UI-only toggles used by your file-view component
  chkregDocUrl?: boolean;
  chklogoDocUrl?: boolean;

  // allow File inside the same key for DynamicForm
  logo_doc_url?: string | File | null;
  reg_doc_url?: string | File | null;
};

export default function OrganisationForm({ onClose }: { onClose?: () => void }) {
  const [form, setForm] = useState<OrgFormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveBusy, setSaveBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    (async () => {
      try {
        const o = await apiGetOrganisation();
        const fixed: OrgFormState = {
          ...o,
          logo_doc_url: o.logo_doc_url ? joinFileUrl(o.logo_doc_url) : "",
          reg_doc_url: o.reg_doc_url ? joinFileUrl(o.reg_doc_url) : "",
          chklogoDocUrl: true,
          chkregDocUrl: true,
        };
        if (alive) setForm(fixed);
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load organisation");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const fields: DynamicField[] = useMemo(() => {
    if (!form) return [];

    return [
      {
        name: "logo_doc_url",
        label: "Company Logo",
        type: "image",
        col: 12,
        max: 1,
        value: (form.logo_doc_url ?? null) as any,
      },

      { name: "org_code", label: "Organisation Code", type: "text", col: 3, value: form.org_code ?? "" },
      { name: "org_name", label: "Organisation Name", type: "text", col: 5, value: form.org_name ?? "" },
      { name: "org_short_name", label: "Short Name", type: "text", col: 4, value: form.org_short_name ?? "" },

      { name: "legal_name", label: "Legal Registered Name", type: "text", col: 6, value: form.legal_name ?? "" },
      { name: "company_type", label: "Company Type", type: "text", col: 3, value: form.company_type ?? "" },
      { name: "industry", label: "Industry", type: "text", col: 3, value: form.industry ?? "" },

      { name: "website", label: "Website", type: "text", col: 6, value: form.website ?? "" },
      { name: "email", label: "Official Email", type: "email", col: 3, value: form.email ?? "" },
      { name: "phone", label: "Main Phone", type: "text", col: 3, value: form.phone ?? "" },

      { name: "reg_no", label: "Registration No", type: "text", col: 3, value: form.reg_no ?? "" },
      { name: "gst_no", label: "GST No", type: "text", col: 3, value: form.gst_no ?? "" },
      { name: "pan_no", label: "PAN No", type: "text", col: 3, value: form.pan_no ?? "" },
      { name: "tan_no", label: "TAN No", type: "text", col: 3, value: form.tan_no ?? "" },

      { name: "timezone", label: "Timezone", type: "text", col: 3, value: form.timezone ?? "" },
      { name: "currency", label: "Currency", type: "text", col: 3, value: form.currency ?? "" },

      { name: "address1", label: "Address Line 1", type: "text", col: 6, value: form.address1 ?? "" },
      { name: "address2", label: "Address Line 2", type: "text", col: 6, value: form.address2 ?? "" },

      { name: "city", label: "City", type: "text", col: 3, value: form.city ?? "" },
      { name: "state", label: "State", type: "text", col: 3, value: form.state ?? "" },
      { name: "country", label: "Country", type: "text", col: 3, value: form.country ?? "" },
      { name: "pincode", label: "Pincode", type: "text", col: 3, value: form.pincode ?? "" },

      {
        name: "reg_doc_url",
        label: "Registration Certificate (PDF URL / path)",
        type: "file-view",
        col: 12,
        value: (form.reg_doc_url ?? "") as any,
        chkregDocUrl: (form as any).chkregDocUrl ?? true,
      },

      { name: "about", label: "About", type: "textarea", col: 12, value: form.about ?? "" },
    ];
  }, [form]);

  const onChange = (name: string, value: FieldValue) =>
    setForm((p) => {
      const next = { ...(p as OrgFormState), [name]: value as any };

      if (name === "logo_doc_url") {
        next.logo_doc_url = value instanceof File ? (value as any) : joinFileUrl(asString(value));
      }

      if (name === "reg_doc_url") {
        next.reg_doc_url = value instanceof File ? (value as any) : joinFileUrl(asString(value));
      }

      return next;
    });

  const save = async () => {
    if (!form) return;

    try {
      setSaveBusy(true);
      setErr(null);

      const logoVal: any = form.logo_doc_url;
      const regVal: any = form.reg_doc_url;

      // file-view checkbox strategy (if your component sends chkregDocUrl)
      const keepReg = (form as any).chkregDocUrl !== false; // default true

      // for logo there is no checkbox in UI, so treat empty as delete
      const keepLogo = (form as any).chklogoDocUrl !== false; // default true

      const payload: UpsertOrganisationRequest = {
        org_code: asString(form.org_code).trim(),
        org_name: asString(form.org_name).trim(),

        org_short_name: optString(form.org_short_name),
        legal_name: optString(form.legal_name),
        company_type: optString(form.company_type),
        industry: optString(form.industry),

        website: optString(form.website),
        email: optString(form.email),
        phone: optString(form.phone),

        reg_no: optString(form.reg_no),
        gst_no: optString(form.gst_no),
        pan_no: optString(form.pan_no),
        tan_no: optString(form.tan_no),

        timezone: optString(form.timezone),
        currency: optString(form.currency),

        address1: optString(form.address1),
        address2: optString(form.address2),
        city: optString(form.city),
        state: optString(form.state),
        country: optString(form.country),
        pincode: optString(form.pincode),

        about: optString(form.about),
      };

      // docs behaviour:
      // - omit => keep
      // - null => delete
      // - file => upload multipart
      const logoStr = stripFileUrl(asString(logoVal)).trim();
      if (!keepLogo || (!logoVal && keepLogo) || (typeof logoVal === "string" && logoStr === "")) {
        payload.logo_doc_url = null;
      }

      const regStr = stripFileUrl(asString(regVal)).trim();
      if (!keepReg) {
        payload.reg_doc_url = null;
      } else if (typeof regVal === "string" && regStr === "") {
        // user cleared
        payload.reg_doc_url = null;
      }

      const fd = new FormData();
      fd.append("data", JSON.stringify(payload));

      if (keepLogo && logoVal instanceof File) fd.append("logoDoc", logoVal);
      if (keepReg && regVal instanceof File) fd.append("regDoc", regVal);

      const saved = await apiUpdateOrganisation(fd);

      setForm({
        ...saved,
        logo_doc_url: saved.logo_doc_url ? joinFileUrl(saved.logo_doc_url) : "",
        reg_doc_url: saved.reg_doc_url ? joinFileUrl(saved.reg_doc_url) : "",
        chklogoDocUrl: true,
        chkregDocUrl: true,
      } as any);

      toast.success("Organisation saved.");
      onClose?.();
    } catch (e: any) {
      const msg = e?.message || "Save failed";
      setErr(msg);
      toast.error(msg);
    } finally {
      setSaveBusy(false);
    }
  };

  if (loading) return <div className="p-4 text-sm text-muted-foreground">Loading...</div>;
  if (!form) return <div className="p-4 text-sm text-red-600">{err || "No data"}</div>;

  return (
    <div className="p-4 md:p-6">
      <Card className="p-4 md:p-6 rounded-none">
        {err ? <div className="mb-3 text-xs text-red-600">{err}</div> : null}

        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-6 gap-3">
          <Button variant="outline" className="rounded-none btn-pressable" onClick={onClose} disabled={saveBusy}>
            Cancel
          </Button>
          <Button className="rounded-none btn-pressable" onClick={save} disabled={saveBusy}>
            {saveBusy ? "Saving..." : "Save"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

(OrganisationForm as any).formMeta = formMeta;
