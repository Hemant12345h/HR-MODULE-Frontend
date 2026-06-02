// erp-frontend/src/views/org/org-structure/costcenters/forms/CostCenterPdf.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import { http, unwrap, apiErrMsg } from "@/api/http";
import { toast } from "react-toastify";
import { joinFileUrl } from "@/lib/files";

export const formMeta = {
  title: "Cost Center Details PDF",
  subtitle: "Printable details for a selected cost center.",
};


type OrganisationView = {
  org_name?: string | null;
  legal_name?: string | null;
  city?: string | null;
  country?: string | null;
  logo_doc_url?: string | null;
};

type CostCenterView = {
  cc_uuid: string;
  cost_center_code: string;
  cost_center_name: string;

  linked_department_uuid: string;
  currency_uuid: string;
  cost_center_type_uuid: string;
  cost_group_uuid: string;

  linked_department_label?: string | null;
  linked_department_code?: string | null;

  currency_label?: string | null;
  currency_code?: string | null;

  cost_center_type_label?: string | null;
  cost_center_type_code?: string | null;

  cost_group_label?: string | null;
  cost_group_code?: string | null;

  annual_budget?: number | null;
  valid_from?: string | null;
  valid_to?: string | null;

  status: "active" | "on-hold" | "inactive";
  remarks?: string | null;
};

/* ---------------- local API calls ---------------- */

async function apiGetOrganisation(): Promise<OrganisationView> {
  try {
    const res = await http.get(`/org/organisations/me`);
    return unwrap<OrganisationView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function apiGetCostCenter(ccUuid: string): Promise<CostCenterView> {
  try {
    const res = await http.get(`/org/cost-centers/${encodeURIComponent(ccUuid)}`);
    return unwrap<CostCenterView>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- helpers ---------------- */

const dash = (v: any) => (v === null || v === undefined || v === "" ? "-" : String(v));
const pick = (...vals: (string | null | undefined)[]) => vals.find((v) => (v || "").trim()) || "-";

function safeUrl(keyOrUrl?: string | null) {
  const s = (keyOrUrl || "").trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;
  return joinFileUrl(s);
}

function money(v?: number | null) {
  if (v === null || v === undefined) return "-";
  const n = Number(v);
  if (Number.isNaN(n)) return dash(v);
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

/* ---------------- component ---------------- */

export default function CostCenterPdf({
  ccUuid,
  onClose,
}: {
  ccUuid: string;
  onClose?: () => void;
}) {
  const [org, setOrg] = useState<OrganisationView | null>(null);
  const [row, setRow] = useState<CostCenterView | null>(null);

  const [loading, setLoading] = useState(false);
  const [orgErr, setOrgErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const o = await apiGetOrganisation();
        if (!alive) return;
        setOrg(o);
      } catch (e: any) {
        if (alive) setOrgErr(e?.message || "Failed to load organisation");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    (async () => {
      if (!ccUuid) return;

      try {
        setLoading(true);
        const x = await apiGetCostCenter(ccUuid);
        if (!alive) return;
        setRow(x);
      } catch (e: any) {
        toast.error(e?.message || "Failed to load cost center");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [ccUuid]);

  const orgLogo = useMemo(() => safeUrl(org?.logo_doc_url ?? null), [org?.logo_doc_url]);

  const dept = useMemo(
    () => pick(row?.linked_department_label, row?.linked_department_code),
    [row?.linked_department_label, row?.linked_department_code]
  );
  const typ = useMemo(
    () => pick(row?.cost_center_type_label, row?.cost_center_type_code),
    [row?.cost_center_type_label, row?.cost_center_type_code]
  );
  const grp = useMemo(
    () => pick(row?.cost_group_label, row?.cost_group_code),
    [row?.cost_group_label, row?.cost_group_code]
  );
  const cur = useMemo(
    () => pick(row?.currency_code, row?.currency_label),
    [row?.currency_code, row?.currency_label]
  );

  return (
    <PdfViewer title="Cost_Center_Details" onClose={onClose}>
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
          <div className="text-2xl font-bold">Cost Center Profile</div>
          <div className="text-xs text-gray-600 mt-1">
            {loading ? "Loading…" : "Organisation Master Document"}
          </div>
        </div>

        {!row && !loading ? (
          <div className="mt-8 text-sm text-gray-700 text-center">Select a cost center</div>
        ) : null}

        {row ? (
          <>
            <Section title="Cost Center Summary" />
            <KV label="Cost Center Name" value={dash(row.cost_center_name)} />
            <KV label="Cost Center Code" value={dash(row.cost_center_code)} />
            <KV label="Status" value={dash(row.status)} />

            <Section title="Classification" />
            <KV label="Type" value={dash(typ)} />
            <KV label="Group" value={dash(grp)} />

            <Section title="References" />
            <KV label="Linked Department" value={dash(dept)} />
            <KV label="Currency" value={dash(cur)} />

            <Section title="Budget & Validity" />
            <KV label="Annual Budget" value={`${money(row.annual_budget)} ${cur !== "-" ? cur : ""}`.trim()} />
            <KV label="Valid From" value={dash(row.valid_from)} />
            <KV label="Valid To" value={dash(row.valid_to)} />

            <Section title="Remarks" />
            <KV label="Remarks" value={dash(row.remarks)} />

            <div className="mt-10 text-center text-[10px] text-gray-500 border-t pt-3">
              Internal Document • Generated by Twenty4X Org Module
            </div>
          </>
        ) : null}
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

(CostCenterPdf as any).formMeta = formMeta;
