// peoplehr/organization/assets/assetmasters/AssetMasters.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Boxes, SquarePlus, FileText } from "lucide-react";

import AssetMastersGrid, { assetMastersGridMeta } from "./forms/AssetMastersGrid";
import AssetMasterForm from "./forms/AssetMasterForm";
import AssetMastersPDF from "./forms/AssetMastersPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "assets", label: "Asset Masters", icon: Boxes },
  { key: "newasset", label: "New Asset", icon: SquarePlus },
  { key: "assetpdf", label: "Asset Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  assets: null,
  newasset: AssetMasterForm as FormComp,
  assetpdf: AssetMastersPDF as FormComp,
};

export default function AssetMasters() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("assets");
  const [pageTitle, setPageTitle] = useState<string>(assetMastersGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(assetMastersGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [formCtx, setFormCtx] = useState<{ action: string; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const [pdfCtx, setPdfCtx] = useState<{ action: string; row: RowData | null }>({
    action: "view",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(assetMastersGridMeta.title);
      setPageSubtitle(assetMastersGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(assetMastersGridMeta.title);
      setPageSubtitle(assetMastersGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || assetMastersGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "assets") {
      setPageTitle(assetMastersGridMeta.title);
      setPageSubtitle(assetMastersGridMeta.subtitle);
      return;
    }

    if (key === "newasset") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newasset");
      return;
    }

    if (key === "assetpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("assetpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("assetpdf");
      applyFormMeta("assetpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newasset");
      applyFormMeta("newasset");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newasset");
      applyFormMeta("newasset");
      return;
    }

    if (action === "delete") {
      const code = (row.assetCode as string) || (row.assetName as string) || "";

      showConfirmToast({
        title: "Delete Asset?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this asset? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Asset deleted.");
          } catch (err) {
            console.error("Delete asset error", err);
            toast.error("Failed to delete asset.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || assetMastersGridMeta.title);
    setPageSubtitle(subtitle || assetMastersGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("assets");
    setPageTitle(assetMastersGridMeta.title);
    setPageSubtitle(assetMastersGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      {/* HEADER */}
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[44px]")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle && <p className="text-xs text-muted-foreground">{pageSubtitle}</p>}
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

      {/* CONTENT */}
      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "assets" && <AssetMastersGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "newasset" && (
          <AssetMasterForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "assetpdf" && <AssetMastersPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
