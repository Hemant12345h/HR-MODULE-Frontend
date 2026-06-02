// peoplehr/employees/safety/incidentsaccidents/IncidentsAccidents.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { FileText, Siren, Settings, SquarePlus } from "lucide-react";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

import IncidentsGrid, { incidentsGridMeta } from "./forms/IncidentsGrid";
import IncidentsForm, { incidentsFormMeta } from "./forms/IncidentsForm";
import IncidentsMasters, {
  incidentsMastersMeta,
} from "./forms/IncidentsMasters";
import IncidentsListPDF from "./forms/IncidentsListPDF";
import IncidentsInfoDrawer from "./forms/IncidentsInfoDrawer";

const buttons = [
  { key: "grid", label: "Incidents", icon: Siren },
  { key: "new", label: "New Incident", icon: SquarePlus },
  { key: "masters", label: "Masters", icon: Settings },
  { key: "pdf", label: "Incidents PDF", icon: FileText },
];

export default function IncidentsAccidents() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("grid");
  const [pageTitle, setPageTitle] = useState<string>(incidentsGridMeta.title);
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    incidentsGridMeta.subtitle,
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

  const applyMeta = (key: string) => {
    if (key === "grid") {
      setPageTitle(incidentsGridMeta.title);
      setPageSubtitle(incidentsGridMeta.subtitle);
      return;
    }
    if (key === "new") {
      setPageTitle(incidentsFormMeta.title);
      setPageSubtitle(incidentsFormMeta.subtitle);
      return;
    }
    if (key === "masters") {
      setPageTitle(incidentsMastersMeta.title);
      setPageSubtitle(incidentsMastersMeta.subtitle);
      return;
    }
  };

  const handleButtonClick = (key: string) => {
    if (key === "pdf") {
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

    if (action === "close") {
      const code = String((row as any).incidentCode || "");

      showConfirmToast({
        title: "Close incident?",
        message: code
          ? `Close ${code}? It will be marked as Closed.`
          : "Close this incident?",
        yesLabel: "Yes, close",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Incident closed (dummy).");
        },
      });
      return;
    }

    if (action === "delete") {
      const code = String((row as any).incidentCode || "");

      showConfirmToast({
        title: "Delete incident?",
        message: code
          ? `Delete ${code}? This cannot be undone.`
          : "Delete this incident? This cannot be undone.",
        yesLabel: "Yes, delete",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Incident deleted (dummy).");
        },
      });
      return;
    }
  };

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
          <IncidentsGrid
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
          <IncidentsForm
            action={formCtx.action}
            row={formCtx.row}
            onClose={onCloseForm}
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || incidentsFormMeta.title);
              setPageSubtitle(s || incidentsFormMeta.subtitle);
            }}
          />
        )}

        {activeKey === "masters" && (
          <IncidentsMasters
            onTitleChange={(t: string, s: string) => {
              setPageTitle(t || incidentsMastersMeta.title);
              setPageSubtitle(s || incidentsMastersMeta.subtitle);
            }}
          />
        )}
      </div>

      <SmartDrawer
        open={openListPdf}
        onOpenChange={setOpenListPdf}
        title="Incidents & Accidents PDF"
        subtitle={`Filter: ${listLabel} • Records: ${listRows.length}`}
        width={1100}
      >
        <IncidentsListPDF
          title={`Incidents_${listLabel}`}
          rows={listRows}
          filterLabel={listLabel}
          onClose={() => setOpenListPdf(false)}
        />
      </SmartDrawer>

      <IncidentsInfoDrawer
        open={infoOpen}
        onOpenChange={setInfoOpen}
        row={infoRow}
      />
    </div>
  );
}
