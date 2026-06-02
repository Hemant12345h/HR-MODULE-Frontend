// erp-frontend/src/views/org/org-structure/costcenters/forms/CostCentersListPdf.tsx
"use client";

import { useEffect, useState } from "react";
import PdfViewer from "@/compos/other/PdfViewer";
import { http, unwrap, apiErrMsg } from "@/api/http";
import { toast } from "react-toastify";

export const formMeta = {
  title: "Cost Centers List PDF",
  subtitle: "Printable list of all cost centers.",
};

export type CostCenterView = {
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

async function apiListCostCenters(): Promise<CostCenterView[]> {
  try {
    const res = await http.get(`/org/cost-centers`);
    return unwrap<CostCenterView[]>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

const dash = (v: any) => (v === null || v === undefined || v === "" ? "-" : String(v));
const pick = (...vals: (string | null | undefined)[]) => vals.find((v) => (v || "").trim()) || "-";

export default function CostCentersListPdf({ onClose }: { onClose?: () => void }) {
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const list = await apiListCostCenters();

        // ✅ map to printable row fields (simple keys for PdfViewer)
        const mapped = (list || []).map((x) => ({
          cost_center_code: x.cost_center_code,
          cost_center_name: x.cost_center_name,

          department: pick(x.linked_department_label, x.linked_department_code),
          type: pick(x.cost_center_type_label, x.cost_center_type_code),
          group: pick(x.cost_group_label, x.cost_group_code),
          currency: pick(x.currency_code, x.currency_label),

          annual_budget: x.annual_budget ?? "-",
          valid_from: x.valid_from ?? "-",
          valid_to: x.valid_to ?? "-",
          status: dash(x.status),
        }));

        setRows(mapped);
      } catch (e: any) {
        toast.error(e?.message || "Failed to load cost centers");
      }
    })();
  }, []);

  // ✅ header in list: PdfViewer title/subtitle + columns header row
  const columns = [
    { key: "cost_center_code", label: "Code" },
    { key: "cost_center_name", label: "Cost Center Name" },
    { key: "department", label: "Department" },
    { key: "type", label: "Type" },
    { key: "group", label: "Group" },
    { key: "currency", label: "Curr" },
    { key: "annual_budget", label: "Budget" },
    { key: "status", label: "Status" },
    { key: "valid_from", label: "Valid From" },
    { key: "valid_to", label: "Valid To" },
  ];

  return (
    <PdfViewer
      title="Cost_Centers_List"
      subtitle="Generated from Org • Cost Centers."
      columns={columns as any}
      rows={rows as any}
      onClose={onClose}
      landscape
    />
  );
}

(CostCentersListPdf as any).formMeta = formMeta;
