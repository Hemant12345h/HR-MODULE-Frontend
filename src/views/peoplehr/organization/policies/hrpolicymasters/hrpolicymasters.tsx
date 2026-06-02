// peoplehr/organization/policies/hrpolicymasters/HRPolicyMasters.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { BookOpenCheck, SquarePlus, FileText } from "lucide-react";

import HRPolicyMastersGrid, { hrPolicyMastersGridMeta } from "./forms/HRPolicyMastersGrid";
import HRPolicyMasterForm from "./forms/HRPolicyMasterForm";
import HRPolicyMastersPDF from "./forms/HRPolicyMastersPDF";

import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

const buttons = [
  { key: "policies", label: "HR Policies", icon: BookOpenCheck },
  { key: "newpolicy", label: "New Policy", icon: SquarePlus },
  { key: "policypdf", label: "Policy Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  policies: null,
  newpolicy: HRPolicyMasterForm as FormComp,
  policypdf: HRPolicyMastersPDF as FormComp,
};

export default function HRPolicyMasters() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("policies");
  const [pageTitle, setPageTitle] = useState<string>(hrPolicyMastersGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(hrPolicyMastersGridMeta.subtitle);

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
      setPageTitle(hrPolicyMastersGridMeta.title);
      setPageSubtitle(hrPolicyMastersGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(hrPolicyMastersGridMeta.title);
      setPageSubtitle(hrPolicyMastersGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || hrPolicyMastersGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "policies") {
      setPageTitle(hrPolicyMastersGridMeta.title);
      setPageSubtitle(hrPolicyMastersGridMeta.subtitle);
      return;
    }

    if (key === "newpolicy") {
      setFormCtx({ action: "new", row: null });
      applyFormMeta("newpolicy");
      return;
    }

    if (key === "policypdf") {
      setPdfCtx({ action: "view", row: selectedRow });
      applyFormMeta("policypdf");
      return;
    }
  };

  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "view") {
      setPdfCtx({ action: "view", row });
      setActiveKey("policypdf");
      applyFormMeta("policypdf");
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("newpolicy");
      applyFormMeta("newpolicy");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("newpolicy");
      applyFormMeta("newpolicy");
      return;
    }

    if (action === "delete") {
      const code = (row.policyCode as string) || (row.policyName as string) || "";

      showConfirmToast({
        title: "Delete HR Policy?",
        message: code
          ? `Are you sure you want to delete ${code}? This action cannot be undone.`
          : "Are you sure you want to delete this policy? This action cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            // TODO: wire to backend
            toast.success("Policy deleted.");
          } catch (err) {
            console.error("Delete HR policy error", err);
            toast.error("Failed to delete policy.");
          }
        },
      });

      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || hrPolicyMastersGridMeta.title);
    setPageSubtitle(subtitle || hrPolicyMastersGridMeta.subtitle);
  };

  const handleCloseForm = () => {
    setActiveKey("policies");
    setPageTitle(hrPolicyMastersGridMeta.title);
    setPageSubtitle(hrPolicyMastersGridMeta.subtitle);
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
        {activeKey === "policies" && <HRPolicyMastersGrid onRowAction={handleRowAction} selectedRow={selectedRow} />}

        {activeKey === "newpolicy" && (
          <HRPolicyMasterForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={handleCloseForm}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "policypdf" && <HRPolicyMastersPDF row={pdfCtx.row} onClose={handleCloseForm} />}
      </div>
    </div>
  );
}
