// hrm-frontend/src/views/peoplehr/organization/structure/companystructure/CompanyStructurePage.tsx
"use client";

import React, { useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Building2, Layers, SquarePlus } from "lucide-react";

import UnitsGrid from "./forms/UnitsGrid";
import OrgForm from "./forms/Organisation";
import NewUnitForm from "./forms/NewUnitForm";
import UnitsPdf from "./forms/UnitsPdf";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

// ----------------------- BUTTON DEFINITIONS -----------------------
const buttons = [
  { key: "org", label: "Organisation", icon: Building2 },
  { key: "units", label: "Units", icon: Layers },
  { key: "newunit", label: "New Unit", icon: SquarePlus },
];

// Form component type with optional formMeta
type FormComp = React.FC<any> & {
  formMeta?: {
    title: string;
    subtitle?: string;
  };
};

const formMap: Record<string, FormComp | null> = {
  org: OrgForm as FormComp,
  units: null,
  newunit: NewUnitForm as FormComp,
  // unitspdf can also expose meta later if you want
};

export default function CompanyStructurePage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("units");

  const [pageTitle, setPageTitle] = useState<string>("All Business Units");
  const [pageSubtitle, setPageSubtitle] = useState<string>("");

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [unitFormCtx, setUnitFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [unitPdfCtx, setUnitPdfCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      // units / non-form
      setPageTitle("All Business Units");
      setPageSubtitle("");
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle("All Business Units");
      setPageSubtitle("");
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || "All Business Units";
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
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
      setUnitFormCtx({
        action: "new",
        row: null,
      });
      applyFormMeta("newunit");
      return;
    }

    if (key === "org") {
      applyFormMeta("org");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      // PDF view
      setUnitPdfCtx({ action: "view", row });
      setActiveKey("unitspdf");
      setPageTitle("Business Unit PDF");
      setPageSubtitle("Printable view of business unit details.");
      return;
    }

    if (action === "edit") {
      setUnitFormCtx({ action: "edit", row });
      setActiveKey("newunit");
      applyFormMeta("newunit");
      return;
    }

    if (action === "delete") {
      showConfirmToast({
        title: "Delete Business Unit?",
        message: `Are you sure you want to delete unit ${
          (row.unitName as string) || (row.unitCode as string) || ""
        }? This action cannot be undone.`,
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: call real delete API
            // await http.post("/business-units/delete", { id: row.id });
            toast.success("Business Unit deleted.");
            // TODO: refresh units list once wired with backend
          } catch (err) {
            console.error("Delete unit error", err);
            toast.error("Failed to delete Business Unit.");
          }
        },
      });

      return;
    }
  };

  const handleCloseForm = () => {
    setActiveKey("units");
    setPageTitle("All Business Units");
    setPageSubtitle("");
  };

  const isButtonActive = (key: string) => key === activeKey;

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      {/* ========== HEADER (aligned with Help / Settings) ========== */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex flex-col gap-1",
            "md:flex-row md:items-center md:justify-between md:h-[40px] md:py-0"
          )}
        >
          {/* Title + subtitle */}
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle && (
              <p className="text-[11px] md:text-xs text-muted-foreground">
                {pageSubtitle}
              </p>
            )}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-4">
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(key) => handleButtonClick(key)} />
          </div>
        </div>
      </div>

      {/* ========== CONTENT ========== */}
      <div className="flex-1 minh-0 overflow-auto">
        {activeKey === "units" && (
          <UnitsGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "org" && (
          <OrgForm
            action="org"
            onClose={handleCloseForm}
          />
        )}

        {activeKey === "newunit" && (
          <NewUnitForm
            action={unitFormCtx.action}
            row={unitFormCtx.row}
            onClose={handleCloseForm}
          />
        )}

        {activeKey === "unitspdf" && (
          <UnitsPdf
            row={unitPdfCtx.row}
            onClose={handleCloseForm}
          />
        )}
      </div>
    </div>
  );
}
