// peoplehr/recruitment/recruitment/offermanagement/OfferManagement.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { BadgeCheck, FileText, Handshake, SquarePlus } from "lucide-react";

import OfferManagementGrid, { offerManagementGridMeta } from "./forms/OfferManagementGrid";
import OfferForm from "./forms/OfferForm";
import OfferPDF from "./forms/OfferPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "offers", label: "Offers", icon: Handshake },
  { key: "newoffer", label: "New Offer", icon: SquarePlus },
  { key: "offerpdf", label: "Offer Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  offers: null,
  newoffer: OfferForm as FormComp,
  offerpdf: OfferPDF as FormComp,
};

export default function OfferManagement() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("offers");
  const [pageTitle, setPageTitle] = useState<string>(offerManagementGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(offerManagementGridMeta.subtitle);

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
      setPageTitle(offerManagementGridMeta.title);
      setPageSubtitle(offerManagementGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(offerManagementGridMeta.title);
      setPageSubtitle(offerManagementGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || offerManagementGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "offers") {
      setPageTitle(offerManagementGridMeta.title);
      setPageSubtitle(offerManagementGridMeta.subtitle);
      return;
    }

    if (key === "newoffer") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newoffer");
      return;
    }

    if (key === "offerpdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("offerpdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("offerpdf");
      applyFormMeta("offerpdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newoffer");
      applyFormMeta("newoffer");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newoffer");
      applyFormMeta("newoffer");
      return;
    }

    if (action === "withdraw") {
      showConfirmToast({
        title: "Withdraw Offer?",
        message: "This will mark offer as Withdrawn (audit-safe). Continue?",
        yesLabel: "Yes, withdraw",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Offer withdrawn.");
        },
      });
      return;
    }

    if (action === "delete") {
      const code = (row.offerCode as string) || (row.candidateName as string) || "";

      showConfirmToast({
        title: "Delete Offer?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this offer? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Offer deleted.");
          } catch (err) {
            console.error("Delete offer error", err);
            toast.error("Failed to delete offer.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || offerManagementGridMeta.title);
    setPageSubtitle(subtitle || offerManagementGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("offers");
    setPageTitle(offerManagementGridMeta.title);
    setPageSubtitle(offerManagementGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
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

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "offers" && <OfferManagementGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "newoffer" && (
          <OfferForm action={formCtx.action} row={formCtx.row} onClose={handleCloseForm} onTitleChange={handleTitleChange} />
        )}

        {activeKey === "offerpdf" && <OfferPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
