// erp-frontend\src\views\org\org-structure\companystructure\companystructure.tsx

"use client";

import React, { useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Building2, Layers, SquarePlus, FileText } from "lucide-react";

import OrganisationForm from "./forms/OrganisationForm";
import BusinessUnitsGrid from "./forms/BusinessUnitsGrid";
import BusinessUnitForm from "./forms/BusinessUnitForm";
import BusinessUnitsListPdf from "./forms/BusinessUnitsListPdf";
import BusinessUnitDetailsPdf from "./forms/BusinessUnitDetailsPdf";

const buttons = [
  { key: "units", label: "Business Units", icon: Layers },
  { key: "org", label: "Organisation", icon: Building2 },
  { key: "newunit", label: "Add Unit", icon: SquarePlus },
  { key: "unitslistpdf", label: "Units List PDF", icon: FileText },
];

type FormComp = React.FC<any> & {
  formMeta?: { title: string; subtitle?: string };
};

const formMap: Record<string, FormComp | null> = {
  units: null,
  org: OrganisationForm as FormComp,
  newunit: BusinessUnitForm as FormComp,
  unitslistpdf: BusinessUnitsListPdf as FormComp,
  unitdetailspdf: BusinessUnitDetailsPdf as FormComp,
};

export default function CompanyStructurePage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("units");
  const [pageTitle, setPageTitle] = useState<string>("All Business Units");
  const [pageSubtitle, setPageSubtitle] = useState<string>("");

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [unitFormCtx, setUnitFormCtx] = useState<{ action: "new" | "edit"; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const [unitPdfCtx, setUnitPdfCtx] = useState<{ row: RowData | null }>({ row: null });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle("All Business Units");
      setPageSubtitle("");
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) return;

    setPageTitle(meta.title || "Company Structure");
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "units") {
      setPageTitle("All Business Units");
      setPageSubtitle("");
      return;
    }

    if (key === "newunit") {
      setUnitFormCtx({ action: "new", row: null });
      applyFormMeta("newunit");
      return;
    }

    applyFormMeta(key);
  };

  const handleRowAction = (action: "view" | "edit" | "delete", row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setUnitPdfCtx({ row });
      setActiveKey("unitdetailspdf");
      applyFormMeta("unitdetailspdf");
      return;
    }

    if (action === "edit") {
      setUnitFormCtx({ action: "edit", row });
      setActiveKey("newunit");
      applyFormMeta("newunit");
      return;
    }

    // delete handled inside grid (so it can refresh itself)
  };

  const goBackToUnits = () => {
    setActiveKey("units");
    setPageTitle("All Business Units");
    setPageSubtitle("");
  };

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col" data-theme={theme}>
      {/* Header */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[40px] md:py-0")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-[11px] md:text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div className="flex flex-wrap gap-4">
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(key) => handleButtonClick(key)} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 minh-0 overflow-auto">
        {activeKey === "units" && <BusinessUnitsGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "org" && <OrganisationForm onClose={goBackToUnits} />}

        {activeKey === "newunit" && (
          <BusinessUnitForm action={unitFormCtx.action} row={unitFormCtx.row} onClose={goBackToUnits} />
        )}

        {activeKey === "unitslistpdf" && <BusinessUnitsListPdf onClose={goBackToUnits} />}

        {activeKey === "unitdetailspdf" && <BusinessUnitDetailsPdf row={unitPdfCtx.row} onClose={goBackToUnits} />}
      </div>
    </div>
  );
}
