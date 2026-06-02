// peoplehr/employees/safety/medicalfitnessrecords/MedicalFitnessRecords.tsx
"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { FileText, ClipboardCheck, Settings, SquarePlus } from "lucide-react";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";

import MedicalFitnessGrid, {
  medicalFitnessGridMeta,
} from "./forms/MedicalFitnessGrid";
import MedicalFitnessForm from "./forms/MedicalFitnessForm";
import MedicalFitnessMasters from "./forms/MedicalFitnessMasters";
import MedicalFitnessListPDF from "./forms/MedicalFitnessListPDF";
import MedicalFitnessInfoDrawer from "./forms/MedicalFitnessInfoDrawer";

const FORM_META = {
  title: "Medical Fitness Record",
  subtitle:
    "Create / edit employee medical fitness record with certificate attachment.",
};

const MASTERS_META = {
  title: "Medical Fitness Masters",
  subtitle:
    "Maintain exam types, fitness statuses and medical centers/doctors.",
};

const buttons = [
  { key: "records", label: "Records", icon: ClipboardCheck },
  { key: "new", label: "New Record", icon: SquarePlus },
  { key: "masters", label: "Masters", icon: Settings },
  { key: "recordspdf", label: "Records PDF", icon: FileText },
];

export default function MedicalFitnessRecords() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("records");
  const [pageTitle, setPageTitle] = useState<string>(
    medicalFitnessGridMeta.title,
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    medicalFitnessGridMeta.subtitle,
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
    if (key === "records") {
      setPageTitle(medicalFitnessGridMeta.title);
      setPageSubtitle(medicalFitnessGridMeta.subtitle);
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
    if (key === "recordspdf") {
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

    if (action === "void") {
      const emp = String((row as any).empName || "");
      const cert = String((row as any).certificateNo || "");
      showConfirmToast({
        title: "Void record?",
        message: emp
          ? `Void fitness record for ${emp}${cert ? ` (Cert: ${cert})` : ""}?`
          : "Void this record?",
        yesLabel: "Yes, void",
        noLabel: "Cancel",
        onYes: async () => {
          toast.success("Record voided (dummy).");
        },
      });
      return;
    }

    toast.info("Action not wired (dummy).");
  };

  const onCloseForm = () => {
    setActiveKey("records");
    applyMeta("records");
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
        {activeKey === "records" && (
          <MedicalFitnessGrid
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
          <MedicalFitnessForm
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
          <MedicalFitnessMasters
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
        title="Medical Fitness Records PDF"
        subtitle={`Filter: ${listLabel} • Records: ${listRows.length}`}
        width={1100}
      >
        <MedicalFitnessListPDF
          title={`Medical_Fitness_${listLabel}`}
          rows={listRows}
          filterLabel={listLabel}
          onClose={() => setOpenListPdf(false)}
        />
      </SmartDrawer>

      <MedicalFitnessInfoDrawer
        open={infoOpen}
        onOpenChange={setInfoOpen}
        row={infoRow}
      />
    </div>
  );
}
