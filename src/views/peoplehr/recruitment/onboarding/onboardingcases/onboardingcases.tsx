// peoplehr/recruitment/onboarding/onboardingcases/OnboardingCases.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Briefcase, FileText, SquarePlus } from "lucide-react";

import OnboardingCasesGrid, { onboardingCasesGridMeta } from "./forms/OnboardingCasesGrid";
import OnboardingCasesForm from "./forms/OnboardingCasesForm";
import OnboardingCasesPDF from "./forms/OnboardingCasesPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "cases", label: "Cases", icon: Briefcase },
  { key: "newcase", label: "New Case", icon: SquarePlus },
  { key: "casepdf", label: "Case Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  cases: null,
  newcase: OnboardingCasesForm as FormComp,
  casepdf: OnboardingCasesPDF as FormComp,
};

export default function OnboardingCases() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("cases");
  const [pageTitle, setPageTitle] = useState<string>(onboardingCasesGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(onboardingCasesGridMeta.subtitle);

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
      setPageTitle(onboardingCasesGridMeta.title);
      setPageSubtitle(onboardingCasesGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(onboardingCasesGridMeta.title);
      setPageSubtitle(onboardingCasesGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || onboardingCasesGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "cases") {
      setPageTitle(onboardingCasesGridMeta.title);
      setPageSubtitle(onboardingCasesGridMeta.subtitle);
      return;
    }

    if (key === "newcase") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newcase");
      return;
    }

    if (key === "casepdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("casepdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("casepdf");
      applyFormMeta("casepdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newcase");
      applyFormMeta("newcase");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newcase");
      applyFormMeta("newcase");
      return;
    }

    if (action === "delete") {
      const code = (row.caseNo as string) || (row.candidateName as string) || "";

      showConfirmToast({
        title: "Delete Onboarding Case?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this onboarding case? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            toast.success("Onboarding case deleted.");
          } catch (err) {
            console.error("Delete onboarding case error", err);
            toast.error("Failed to delete onboarding case.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || onboardingCasesGridMeta.title);
    setPageSubtitle(subtitle || onboardingCasesGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("cases");
    setPageTitle(onboardingCasesGridMeta.title);
    setPageSubtitle(onboardingCasesGridMeta.subtitle);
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
        {activeKey === "cases" && <OnboardingCasesGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "newcase" && (
          <OnboardingCasesForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "casepdf" && <OnboardingCasesPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
