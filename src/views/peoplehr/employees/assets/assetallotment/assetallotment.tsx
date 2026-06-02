// peoplehr/employees/assets/assetallotment/AssetAllotment.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { PackageCheck, SquarePlus, FileText } from "lucide-react";

import AssetAllotmentGrid, { assetAllotmentGridMeta } from "./forms/AssetAllotmentGrid";
import AssetAllotmentForm from "./forms/AssetAllotmentForm";
import AssetAllotmentDetails from "./forms/AssetAllotmentDetails";

const buttons = [
  { key: "list", label: "Allotments", icon: PackageCheck },
  { key: "new", label: "New Allotment", icon: SquarePlus },
  { key: "details", label: "Details", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  list: null,
  new: AssetAllotmentForm as FormComp,
  details: AssetAllotmentDetails as FormComp,
};

export default function AssetAllotment() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("list");
  const [pageTitle, setPageTitle] = useState<string>(assetAllotmentGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(assetAllotmentGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [formCtx, setFormCtx] = useState<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(assetAllotmentGridMeta.title);
      setPageSubtitle(assetAllotmentGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(assetAllotmentGridMeta.title);
      setPageSubtitle(assetAllotmentGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || assetAllotmentGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    if (key === "details" && !selectedRow) return;

    setActiveKey(key);

    if (key === "list") {
      setPageTitle(assetAllotmentGridMeta.title);
      setPageSubtitle(assetAllotmentGridMeta.subtitle);
      return;
    }

    if (key === "new") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("new");
      return;
    }

    if (key === "details") {
      applyFormMeta("details");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "select") return;

    if (action === "view") {
      setActiveKey("details");
      applyFormMeta("details");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }

    if (action === "return") {
      setFormCtx({ action: "return", row });
      setActiveKey("new");
      applyFormMeta("new");
      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || assetAllotmentGridMeta.title);
    setPageSubtitle(subtitle || assetAllotmentGridMeta.subtitle);
  };

  const handleClose = () => {
    setActiveKey("list");
    setPageTitle(assetAllotmentGridMeta.title);
    setPageSubtitle(assetAllotmentGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[44px]")}>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm font-semibold truncate">{pageTitle}</h1>
            {pageSubtitle && <p className="text-xs text-muted-foreground truncate">{pageSubtitle}</p>}
          </div>

          <div
            className="
              flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(k) => handleButtonClick(k)} />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "list" && (
          <AssetAllotmentGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "new" && (
          <AssetAllotmentForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleClose}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "details" && (
          <AssetAllotmentDetails row={selectedRow} onClose={handleClose} onTitleChange={handleTitleChange} />
        )}
      </div>
    </div>
  );
}
