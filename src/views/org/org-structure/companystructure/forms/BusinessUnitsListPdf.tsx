"use client";

import { useEffect, useState } from "react";
import PdfViewer from "@/compos/other/PdfViewer";
import { http, unwrap, apiErrMsg } from "@/api/http";
import { toast } from "react-toastify";
import type { BusinessUnitView } from "../org.types";

export const formMeta = {
  title: "Business Units List PDF",
  subtitle: "Printable list of all business units.",
};

const API_PREFIX = "/org";

async function apiListBusinessUnits(): Promise<BusinessUnitView[]> {
  try {
    const res = await http.get(`${API_PREFIX}/business-units`);
    return unwrap<BusinessUnitView[]>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

export default function BusinessUnitsListPdf({ onClose }: { onClose?: () => void }) {
  const [rows, setRows] = useState<BusinessUnitView[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const list = await apiListBusinessUnits();
        setRows(list);
      } catch (e: any) {
        toast.error(e?.message || "Failed to load business units");
      }
    })();
  }, []);

  const columns = [
    { key: "unit_code", label: "Code" },
    { key: "unit_name", label: "Unit Name" },
    { key: "region", label: "Region" },
    { key: "country", label: "Country" },
    { key: "unit_head", label: "Unit Head" },
    { key: "status", label: "Status" },
    { key: "currency", label: "Curr" },
  ];

  return (
    <PdfViewer
      title="Business_Units_List"
      subtitle="Generated from Org module."
      columns={columns as any}
      rows={rows as any}
      onClose={onClose}
      landscape
    />
  );
}

(BusinessUnitsListPdf as any).formMeta = formMeta;
