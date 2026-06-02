// peoplehr/recruitment/onboarding/onboardingtemplates/OnboardingTemplates.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { LayoutTemplate, FileText, SquarePlus } from "lucide-react";

import OnboardingTemplatesGrid, { onboardingTemplatesGridMeta } from "./forms/OnboardingTemplatesGrid";
import OnboardingTemplateForm from "./forms/OnboardingTemplateForm";
import OnboardingTemplatePDF from "./forms/OnboardingTemplatePDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "templates", label: "Templates", icon: LayoutTemplate },
  { key: "newtemplate", label: "New Template", icon: SquarePlus },
  { key: "templatepdf", label: "Template Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  templates: null,
  newtemplate: OnboardingTemplateForm as FormComp,
  templatepdf: OnboardingTemplatePDF as FormComp,
};

export default function OnboardingTemplates() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("templates");
  const [pageTitle, setPageTitle] = useState<string>(onboardingTemplatesGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(onboardingTemplatesGridMeta.subtitle);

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
      setPageTitle(onboardingTemplatesGridMeta.title);
      setPageSubtitle(onboardingTemplatesGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(onboardingTemplatesGridMeta.title);
      setPageSubtitle(onboardingTemplatesGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || onboardingTemplatesGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "templates") {
      setPageTitle(onboardingTemplatesGridMeta.title);
      setPageSubtitle(onboardingTemplatesGridMeta.subtitle);
      return;
    }

    if (key === "newtemplate") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newtemplate");
      return;
    }

    if (key === "templatepdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("templatepdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("templatepdf");
      applyFormMeta("templatepdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newtemplate");
      applyFormMeta("newtemplate");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newtemplate");
      applyFormMeta("newtemplate");
      return;
    }

    if (action === "delete") {
      const code = (row.templateCode as string) || (row.templateName as string) || "";

      showConfirmToast({
        title: "Delete Template?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this template? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Template deleted.");
          } catch (err) {
            console.error("Delete template error", err);
            toast.error("Failed to delete template.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || onboardingTemplatesGridMeta.title);
    setPageSubtitle(subtitle || onboardingTemplatesGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("templates");
    setPageTitle(onboardingTemplatesGridMeta.title);
    setPageSubtitle(onboardingTemplatesGridMeta.subtitle);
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
        {activeKey === "templates" && (
          <OnboardingTemplatesGrid onRowAction={handleRowAction} selectedRow={selectedRow} />
        )}

        {activeKey === "newtemplate" && (
          <OnboardingTemplateForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "templatepdf" && <OnboardingTemplatePDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
