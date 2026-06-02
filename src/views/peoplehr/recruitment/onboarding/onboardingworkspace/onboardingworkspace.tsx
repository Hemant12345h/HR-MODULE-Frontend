// peoplehr/recruitment/onboarding/onboardingworkspace/OnboardingWorkspace.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { LayoutDashboard, Monitor, FileText } from "lucide-react";

import OnboardingWorkspaceGrid, { onboardingWorkspaceGridMeta } from "./forms/OnboardingWorkspaceGrid";
import OnboardingWorkspacePanel from "./forms/OnboardingWorkspacePanel";
import OnboardingWorkspacePDF from "./forms/OnboardingWorkspacePDF";

const buttons = [
  { key: "worklist", label: "Worklist", icon: LayoutDashboard },
  { key: "workspace", label: "Workspace", icon: Monitor },
  { key: "workspacepdf", label: "Workspace Pdf", icon: FileText },
];

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const formMap: Record<string, FormComp | null> = {
  worklist: null,
  workspace: OnboardingWorkspacePanel as FormComp,
  workspacepdf: OnboardingWorkspacePDF as FormComp,
};

export default function OnboardingWorkspace() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("worklist");
  const [pageTitle, setPageTitle] = useState<string>(onboardingWorkspaceGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(onboardingWorkspaceGridMeta.subtitle);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);
  const [pdfRow, setPdfRow] = useState<RowData | null>(null);

  const applyMeta = (key: string) => {
    const comp = formMap[key];
    if (!comp) {
      setPageTitle(onboardingWorkspaceGridMeta.title);
      setPageSubtitle(onboardingWorkspaceGridMeta.subtitle);
      return;
    }
    const meta = (comp as FormComp).formMeta;
    if (!meta) {
      setPageTitle(onboardingWorkspaceGridMeta.title);
      setPageSubtitle(onboardingWorkspaceGridMeta.subtitle);
      return;
    }
    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || onboardingWorkspaceGridMeta.title;
    setPageTitle(btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const openWorkspace = (row: RowData) => {
    setSelectedRow(row);
    setActiveKey("workspace");
    applyMeta("workspace");
  };

  const openPdf = (row: RowData) => {
    setPdfRow(row);
    setActiveKey("workspacepdf");
    applyMeta("workspacepdf");
  };

  const handleButtonClick = (key: string) => {
    if (key === "workspace" && !selectedRow) {
      setActiveKey("worklist");
      applyMeta("worklist");
      return;
    }

    setActiveKey(key);

    if (key === "worklist") applyMeta("worklist");
    if (key === "workspace") applyMeta("workspace");
    if (key === "workspacepdf") {
      setPdfRow(selectedRow);
      applyMeta("workspacepdf");
    }
  };

  const handleCloseToList = () => {
    setActiveKey("worklist");
    setPageTitle(onboardingWorkspaceGridMeta.title);
    setPageSubtitle(onboardingWorkspaceGridMeta.subtitle);
  };

  const handleTitleChange = (t: string, s: string) => {
    setPageTitle(t || onboardingWorkspaceGridMeta.title);
    setPageSubtitle(s || onboardingWorkspaceGridMeta.subtitle);
  };

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none" data-theme={theme}>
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
        {activeKey === "worklist" && (
          <OnboardingWorkspaceGrid
            selectedRow={selectedRow}
            onOpen={(row) => openWorkspace(row)}
            onViewPdf={(row) => openPdf(row)}
          />
        )}

        {activeKey === "workspace" && selectedRow && (
          <OnboardingWorkspacePanel
            row={selectedRow}
            onBack={handleCloseToList}
            onViewPdf={() => openPdf(selectedRow)}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "workspacepdf" && <OnboardingWorkspacePDF row={pdfRow} onClose={() => setActiveKey("workspace")} />}
      </div>
    </div>
  );
}
