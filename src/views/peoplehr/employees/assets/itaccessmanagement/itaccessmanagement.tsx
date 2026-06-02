// peoplehr/employees/assets/itaccessmanagement/ITAccessManagement.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { FileText, Boxes, Settings, SquarePlus } from "lucide-react";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

import ITAccessInventoryGrid, {
  itAccessInventoryGridMeta,
} from "./forms/ITAccessInventoryGrid";
import ITAccessInventoryForm from "./forms/ITAccessInventoryForm";
import ITAccessMasters from "./forms/ITAccessMasters";
import ITAccessInventoryListPDF from "./forms/ITAccessInventoryListPDF";
import ITAccessInventoryInfoDrawer from "./forms/ITAccessInventoryInfoDrawer";

const FORM_META = {
  title: "Inventory Item",
  subtitle: "Create / edit inventory item with vendor and invoice attachment.",
};

const MASTERS_META = {
  title: "IT Access Masters",
  subtitle: "Maintain categories, types, and vendors (combo select).",
};

const buttons = [
  { key: "inventory", label: "Inventory", icon: Boxes },
  { key: "new", label: "New Item", icon: SquarePlus },
  { key: "masters", label: "Masters", icon: Settings },
  { key: "inventorypdf", label: "Inventory PDF", icon: FileText },
];

export default function ITAccessManagement() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("inventory");
  const [pageTitle, setPageTitle] = useState<string>(
    itAccessInventoryGridMeta.title,
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    itAccessInventoryGridMeta.subtitle,
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoRow, setInfoRow] = useState<RowData | null>(null);

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);
  const [formCtx, setFormCtx] = useState<{
    action: string;
    row: RowData | null;
  }>({
    action: "new",
    row: null,
  });

  const [listRows, setListRows] = useState<RowData[]>([]);
  const [listLabel, setListLabel] = useState<string>("All");
  const [openListPdf, setOpenListPdf] = useState(false);

  const applyMeta = (key: string) => {
    if (key === "inventory") {
      setPageTitle(itAccessInventoryGridMeta.title);
      setPageSubtitle(itAccessInventoryGridMeta.subtitle);
      return;
    }
    if (key === "new") {
      setPageTitle(FORM_META.title);
      setPageSubtitle(FORM_META.subtitle);
      return;
    }
    if (key === "masters") {
      setPageTitle(MASTERS_META.title);
      setPageSubtitle(MASTERS_META.subtitle);
      return;
    }
  };

  const handleButtonClick = (key: string) => {
    if (key === "inventorypdf") {
      setOpenListPdf(true);
      return;
    }

    setActiveKey(key);
    applyMeta(key);

    if (key === "new") setFormCtx({ action: "new", row: null });
  };

  const handleRowAction = (action: string, row: RowData) => {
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

    if (action === "info") {
      toast.info("Info drawer can be added next (history + links + actions).");
      return;
    }

    if (action === "retire") {
      const code = String((row as any).itemCode || "");
      showConfirmToast({
        title: "Retire item?",
        message: code
          ? `Retire ${code}? It will move to Expired list.`
          : "Retire this item?",
        yesLabel: "Yes, retire",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Item retired (dummy).");
        },
      });
    }
  };

  const onCloseForm = () => {
    setActiveKey("inventory");
    applyMeta("inventory");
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
        {activeKey === "inventory" && (
          <ITAccessInventoryGrid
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
          <ITAccessInventoryForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={onCloseForm}
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || FORM_META.title);
              setPageSubtitle(s || FORM_META.subtitle);
            }}
          />
        )}

        {activeKey === "masters" && (
          <ITAccessMasters
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || MASTERS_META.title);
              setPageSubtitle(s || MASTERS_META.subtitle);
            }}
          />
        )}
      </div>

      <SmartDrawer
        open={openListPdf}
        onOpenChange={setOpenListPdf}
        title="Inventory List PDF"
        subtitle={`Filter: ${listLabel} • Items: ${listRows.length}`}
        width={1100}
      >
        <ITAccessInventoryListPDF
          title={`IT_Inventory_${listLabel}`}
          rows={listRows}
          filterLabel={listLabel}
          onClose={() => setOpenListPdf(false)}
        />
      </SmartDrawer>

      <ITAccessInventoryInfoDrawer
        open={infoOpen}
        onOpenChange={setInfoOpen}
        row={infoRow}
      />
    </div>
  );
}
