// erp-frontend\src\views\org\org-structure\costcenters\costcenters.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Wallet, SquarePlus, Link2, FileText } from "lucide-react";

import CostCentersGrid from "./forms/CostCentersGrid";
import CostCenterForm from "./forms/CostCenterForm";
import CostCenterAssign from "./forms/CostCenterAssign";
import CostCenterPdf from "./forms/CostCenterPdf";
import CostCentersListPdf from "./forms/CostCentersListPdf";

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

export type CostCenter = {
  ccUuid: string;

  costCenterCode: string;
  costCenterName: string;

  costCenterType: string;
  costGroup: string;
  linkedDepartment: string;

  currency: string;
  annualBudget?: number | null;

  validFrom?: string | null; // YYYY-MM-DD
  validTo?: string | null;   // YYYY-MM-DD

  status: "active" | "on-hold" | "inactive";
  remarks?: string | null;
};

const buttons = [
  { key: "list", label: "Cost Centers", icon: Wallet },
  { key: "new", label: "Add Cost Center", icon: SquarePlus },
  { key: "assign", label: "Assignments", icon: Link2 },
  { key: "listpdf", label: "List PDF", icon: FileText },
  { key: "pdf", label: "Details PDF", icon: FileText },
];

const formMap: Record<string, FormComp | null> = {
  list: null,
  new: CostCenterForm as FormComp,
  assign: CostCenterAssign as FormComp,
  listpdf: CostCentersListPdf as FormComp,
  pdf: CostCenterPdf as FormComp,
};

export default function CostCentersPage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("list");
  const [pageTitle, setPageTitle] = useState<string>("All Cost Centers");
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    "Cost Center master + assignments to BU/Branch/Location/Unit."
  );

  const [selectedCC, setSelectedCC] = useState<CostCenter | null>(null);

  const [formCtx, setFormCtx] = useState<{ action: "new" | "edit"; row: CostCenter | null }>({
    action: "new",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle("All Cost Centers");
      setPageSubtitle("Cost Center master + assignments to BU/Branch/Location/Unit.");
      return;
    }
    const meta = (form as FormComp).formMeta;
    if (!meta) return;
    setPageTitle(meta.title || "Cost Centers");
    setPageSubtitle(meta.subtitle || "");
  };

  const goList = () => {
    setActiveKey("list");
    setPageTitle("All Cost Centers");
    setPageSubtitle("Cost Center master + assignments to BU/Branch/Location/Unit.");
  };

  const handleButton = (key: string) => {
    setActiveKey(key);

    if (key === "list") return goList();

    if (key === "new") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta(key);
      return;
    }

    applyFormMeta(key);
  };

  const onRowAction = (action: string, row: CostCenter) => {
    setSelectedCC(row);

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }

    if (action === "assign") {
      setActiveKey("assign");
      applyFormMeta("assign");
      return;
    }

    if (action === "view") {
      setActiveKey("pdf");
      applyFormMeta("pdf");
      return;
    }
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[40px] md:py-0")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-[11px] md:text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div className="flex flex-wrap gap-4">
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(key) => handleButton(key)} />
          </div>
        </div>
      </div>

      <div className="flex-1 minh-0 overflow-auto">
        {activeKey === "list" && <CostCentersGrid selectedRow={selectedCC} onRowAction={onRowAction} />}

        {activeKey === "new" && (
          <CostCenterForm action={formCtx.action} row={formCtx.row} onClose={goList} />
        )}

        {activeKey === "assign" && (
          <CostCenterAssign
            ccUuid={selectedCC?.ccUuid || ""}
            onPickCostCenter={() => setActiveKey("list")}
          />
        )}

        {activeKey === "listpdf" && <CostCentersListPdf />}

        {activeKey === "pdf" && <CostCenterPdf ccUuid={selectedCC?.ccUuid || ""} />}
      </div>
    </div>
  );
}
