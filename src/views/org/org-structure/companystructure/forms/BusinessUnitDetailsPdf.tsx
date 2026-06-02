// erp-frontend\src\views\org\org-structure\companystructure\forms\BusinessUnitDetailsPdf.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";
import { joinFileUrl } from "@/lib/files";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { BusinessUnitView, OrganisationView } from "../org.types";

export const formMeta = {
  title: "Business Unit Details PDF",
  subtitle: "Printable details for a selected business unit.",
};

const API_PREFIX = "/org";

/* ---------------- local API calls (NO org.api.ts) ---------------- */

async function apiGetOrganisation(): Promise<OrganisationView> {
  try {
    const res = await http.get(`${API_PREFIX}/organisations/me`);
    return unwrap<OrganisationView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- helpers ---------------- */

const dash = (v: any) => (v === null || v === undefined || v === "" ? "-" : String(v));
const join = (...parts: (string | undefined | null)[]) => parts.filter(Boolean).join(", ") || "-";

function safeUrl(keyOrUrl?: string | null) {
  const s = (keyOrUrl || "").trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return joinFileUrl(s);
}

export default function BusinessUnitDetailsPdf({
  row,
  onClose,
}: {
  row?: (RowData & Partial<BusinessUnitView>) | null;
  onClose?: () => void;
}) {
  const [org, setOrg] = useState<OrganisationView | null>(null);
  const [orgErr, setOrgErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const o = await apiGetOrganisation();
        if (!alive) return;

        setOrg({
          ...o,
          // keep as key in state, but we will join while rendering
          logo_doc_url: o.logo_doc_url ?? null,
        });
      } catch (e: any) {
        if (alive) setOrgErr(e?.message || "Failed to load organisation");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const u = useMemo(() => (row ?? {}) as Partial<BusinessUnitView>, [row]);

  const orgLogo = useMemo(() => safeUrl(org?.logo_doc_url ?? null), [org?.logo_doc_url]);

  return (
    <PdfViewer title="Business_Unit_Details" onClose={onClose}>
      <Card className="relative p-8 max-w-4xl mx-auto bg-white text-black border rounded-none print:shadow-none break-words">
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <div className="text-xl font-bold">{org?.org_name || "Organisation"}</div>
            <div className="text-xs text-gray-600">{org?.legal_name || ""}</div>
            <div className="text-xs mt-1">
              {org?.city ? `${org.city}${org?.country ? `, ${org.country}` : ""}` : ""}
            </div>
            {orgErr ? <div className="text-[10px] text-red-600 mt-1">{orgErr}</div> : null}
          </div>

          {orgLogo ? <img src={orgLogo} alt="Org logo" className="h-14 object-contain" /> : null}
        </div>

        <div className="mt-6 text-center">
          <div className="text-2xl font-bold">Business Unit Profile</div>
          <div className="text-xs text-gray-600 mt-1">Company Structure Document</div>
        </div>

        <Section title="Unit Summary" />
        <KV label="Unit Name" value={dash(u.unit_name)} />
        <KV label="Unit Code" value={dash(u.unit_code)} />
        <KV label="Short Name" value={dash(u.unit_short_name)} />
        <KV label="Internal Ref" value={dash(u.internal_ref)} />
        <KV label="Go Live Date" value={dash(u.go_live_date)} />
        <KV label="Status" value={dash(u.status)} />

        <Section title="Operations & Location" />
        <KV label="Line of Business" value={dash(u.business_line)} />
        <KV label="Region / Country" value={`${dash(u.region)} / ${dash(u.country)}`} />
        <KV label="Timezone" value={dash(u.timezone)} />
        <KV label="Currency" value={dash(u.currency)} />

        <Section title="Contact" />
        <KV label="Official Email" value={dash(u.official_email)} />
        <KV label="Official Phone" value={dash(u.official_phone)} />
        <KV label="Unit Head" value={dash(u.unit_head)} />
        <KV label="Head Email" value={dash(u.unit_head_email)} />
        <KV label="Head Phone" value={dash(u.unit_head_phone)} />

        <Section title="Address" />
        <KV label="Address" value={join(u.address1, u.address2)} />
        <KV label="City / State" value={`${dash(u.city)} / ${dash(u.state)}`} />
        <KV label="Pincode" value={dash(u.pincode)} />
        <KV label="Country" value={dash(u.address_country)} />

        <Section title="Module Scope" />
        <div className="grid grid-cols-3 gap-2 text-xs">
          <ScopeBox label="HR" value={!!u.hr_enabled} />
          <ScopeBox label="Payroll" value={!!u.payroll_enabled} />
          <ScopeBox label="Attendance" value={!!u.attendance_enabled} />
        </div>

        <div className="mt-10 text-center text-[10px] text-gray-500 border-t pt-3">
          Internal Document • Generated by Twenty4X Org Module
        </div>
      </Card>
    </PdfViewer>
  );
}

function Section({ title }: { title: string }) {
  return (
    <div className="mt-6 mb-2 text-sm font-semibold bg-gray-100 px-3 py-2 border-l-4 border-black">
      {title}
    </div>
  );
}

function KV({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <table className="w-full border-collapse text-xs mb-1">
      <tbody>
        <tr>
          <td className="border p-2 w-[30%] font-semibold bg-gray-50">{label}</td>
          <td className="border p-2">{value ?? "-"}</td>
        </tr>
      </tbody>
    </table>
  );
}

function ScopeBox({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="border p-2">
      <div className="font-semibold">{label}</div>
      <div className="text-gray-600">{value ? "Enabled" : "Disabled"}</div>
    </div>
  );
}

(BusinessUnitDetailsPdf as any).formMeta = formMeta;
