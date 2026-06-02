// peoplehr/employees/safety/compliancedeclarations/ComplianceDeclarations.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { FileText, ShieldCheck, Settings, SquarePlus } from "lucide-react";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

import DeclarationsGrid, {
  declarationsGridMeta,
} from "./forms/DeclarationsGrid";
import DeclarationForm, { declarationFormMeta } from "./forms/DeclarationForm";
import DeclarationsMasters, {
  declarationsMastersMeta,
} from "./forms/DeclarationsMasters";
import DeclarationsListPDF from "./forms/DeclarationsListPDF";
import DeclarationInfoDrawer from "./forms/DeclarationInfoDrawer";

const buttons = [
  { key: "grid", label: "Declarations", icon: ShieldCheck },
  { key: "new", label: "New Declaration", icon: SquarePlus },
  { key: "masters", label: "Masters", icon: Settings },
  { key: "pdf", label: "Declarations PDF", icon: FileText },
];

export default function ComplianceDeclarations() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("grid");
  const [pageTitle, setPageTitle] = useState<string>(
    declarationsGridMeta.title,
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    declarationsGridMeta.subtitle,
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const [formCtx, setFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [infoOpen, setInfoOpen] = useState(false);
  const [infoRow, setInfoRow] = useState<RowData | null>(null);

  const [listRows, setListRows] = useState<RowData[]>([]);
  const [listLabel, setListLabel] = useState<string>("All");
  const [openListPdf, setOpenListPdf] = useState(false);

  function applyMeta(key: string) {
    if (key === "grid") {
      setPageTitle(declarationsGridMeta.title);
      setPageSubtitle(declarationsGridMeta.subtitle);
      return;
    }
    if (key === "new") {
      setPageTitle(declarationFormMeta.title);
      setPageSubtitle(declarationFormMeta.subtitle);
      return;
    }
    if (key === "masters") {
      setPageTitle(declarationsMastersMeta.title);
      setPageSubtitle(declarationsMastersMeta.subtitle);
      return;
    }
  }

  function handleButtonClick(key: string) {
    if (key === "pdf") {
      setOpenListPdf(true);
      return;
    }
    setActiveKey(key);
    applyMeta(key);
    if (key === "new") setFormCtx({ action: "new", row: null });
  }

  function handleRowAction(action: string, row: RowData) {
    setSelectedRow(row);

    if (action === "info") {
      setInfoRow(row);
      setInfoOpen(true);
      return;
    }

    if (action === "edit") {
      setFormCtx({ action: "edit", row });
      setActiveKey("new");
      applyMeta("new");
      return;
    }

    if (action === "clone") {
      setFormCtx({ action: "clone", row });
      setActiveKey("new");
      applyMeta("new");
      return;
    }

    if (action === "revoke") {
      const code = String((row as any).declCode || "");

      showConfirmToast({
        title: "Revoke declaration?",
        message: code
          ? `Revoke ${code}? It will be marked as Revoked.`
          : "Revoke this declaration?",
        yesLabel: "Yes, revoke",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Declaration revoked (dummy).");
        },
      });
      return;
    }

    if (action === "delete") {
      const code = String((row as any).declCode || "");

      showConfirmToast({
        title: "Delete declaration?",
        message: code
          ? `Delete ${code}? This cannot be undone.`
          : "Delete this declaration? This cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Declaration deleted (dummy).");
        },
      });
      return;
    }
  }

  const onCloseForm = () => {
    setActiveKey("grid");
    applyMeta("grid");
  };

  const headerButtons = useMemo(() => buttons, []);

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex flex-col gap-1",
            "md:flex-row md:items-center md:justify-between md:h-[44px]",
          )}
        >
          <div className="flex flex-col gap-0.5">
            <h1 className="text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? (
              <p className="text-xs text-muted-foreground">{pageSubtitle}</p>
            ) : null}
          </div>

          <div
            className="
              flex flex-wrap gap-3
              [&_.btn-active]:border-l-[6px]
              [&_.btn-active]:pl-2
              [&_.btn-active]:border-[hsl(var(--primary))]
            "
          >
            <ButtonGroup
              buttons={headerButtons}
              activeKey={activeKey}
              onAction={(k) => handleButtonClick(k)}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "grid" && (
          <DeclarationsGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
            onListContextChange={(rows: RowData[], label: string) => {
              setListRows(rows);
              setListLabel(label);
            }}
            onRequestListPdf={(rows: RowData[], label: string) => {
              setListRows(rows);
              setListLabel(label);
              setOpenListPdf(true);
            }}
          />
        )}

        {activeKey === "new" && (
          <DeclarationForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={onCloseForm}
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || declarationFormMeta.title);
              setPageSubtitle(s || declarationFormMeta.subtitle);
            }}
          />
        )}

        {activeKey === "masters" && (
          <DeclarationsMasters
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || declarationsMastersMeta.title);
              setPageSubtitle(s || declarationsMastersMeta.subtitle);
            }}
          />
        )}
      </div>

      <SmartDrawer
        open={openListPdf}
        onOpenChange={setOpenListPdf}
        title="Compliance Declarations PDF"
        subtitle={`Filter: ${listLabel} • Records: ${listRows.length}`}
        width={1100}
      >
        <DeclarationsListPDF
          title={`ComplianceDeclarations_${listLabel}`}
          rows={listRows}
          filterLabel={listLabel}
          onClose={() => setOpenListPdf(false)}
        />
      </SmartDrawer>

      <DeclarationInfoDrawer
        open={infoOpen}
        onOpenChange={setInfoOpen}
        row={infoRow}
      />
    </div>
  );
}
