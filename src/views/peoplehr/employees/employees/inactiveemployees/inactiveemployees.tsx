// peoplehr/employees/employees/inactiveemployees/InactiveEmployees.tsx
"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { Users, FileClock, RefreshCcw } from "lucide-react";
import { toast } from "react-toastify";

import InactiveEmployeesGrid, {
  inactiveEmployeesGridMeta,
} from "./forms/InactiveEmployeesGrid";
import InactiveEmployeeExitDetails from "./forms/InactiveEmployeeExitDetails";
import InactiveEmployeeRehireForm from "./forms/InactiveEmployeeRehireForm";

const buttons = [
  { key: "list", label: "Inactive List", icon: Users },
  { key: "exitdetails", label: "Exit Details", icon: FileClock },
  { key: "rehire", label: "Rehire", icon: RefreshCcw },
];

type FormComp = React.FC<any> & {
  formMeta?: { title: string; subtitle?: string };
};

const formMap: Record<string, FormComp | null> = {
  list: null,
  exitdetails: InactiveEmployeeExitDetails as FormComp,
  rehire: InactiveEmployeeRehireForm as FormComp,
};

export default function InactiveEmployees() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("list");
  const [pageTitle, setPageTitle] = useState<string>(
    inactiveEmployeesGridMeta.title
  );
  const [pageSubtitle, setPageSubtitle] = useState<string>(
    inactiveEmployeesGridMeta.subtitle
  );

  const [selectedRow, setSelectedRow] = useState<RowData | null>(null);

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle(inactiveEmployeesGridMeta.title);
      setPageSubtitle(inactiveEmployeesGridMeta.subtitle);
      return;
    }

    const meta = (form as FormComp).formMeta;
    if (!meta) {
      setPageTitle(inactiveEmployeesGridMeta.title);
      setPageSubtitle(inactiveEmployeesGridMeta.subtitle);
      return;
    }

    const btnLabel = buttons.find((b) => b.key === key)?.label;
    const baseTitle = meta.title || inactiveEmployeesGridMeta.title;
    const finalTitle = btnLabel ? `${baseTitle} – ${btnLabel}` : baseTitle;

    setPageTitle(finalTitle);
    setPageSubtitle(meta.subtitle || "");
  };

  const handleButtonClick = (key: string) => {
    if (key !== "list" && !selectedRow) {
      toast.info("Select an employee first.");
      return;
    }
    setActiveKey(key);
    applyFormMeta(key);
  };


  const handleRowAction = (action: string, row: RowData) => {
    setSelectedRow(row);

    if (action === "select") {
      return;
    }

    if (action === "view") {
      setActiveKey("exitdetails");
      applyFormMeta("exitdetails");
      return;
    }

    if (action === "rehire") {
      setActiveKey("rehire");
      applyFormMeta("rehire");
      return;
    }
  };

  const handleTitleChange = (title: string, subtitle: string) => {
    setPageTitle(title || inactiveEmployeesGridMeta.title);
    setPageSubtitle(subtitle || inactiveEmployeesGridMeta.subtitle);
  };

  const handleClose = () => {
    setActiveKey("list");
    setPageTitle(inactiveEmployeesGridMeta.title);
    setPageSubtitle(inactiveEmployeesGridMeta.subtitle);
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col rounded-none"
      data-theme={theme}
    >
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div
          className={cn(
            "flex flex-col gap-1",
            "md:flex-row md:items-center md:justify-between md:h-[44px]"
          )}
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="text-sm font-semibold truncate">{pageTitle}</h1>
            {pageSubtitle && (
              <p className="text-xs text-muted-foreground truncate">
                {pageSubtitle}
              </p>
            )}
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
              buttons={buttons}
              activeKey={activeKey}
              onAction={(k) => handleButtonClick(k)}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {activeKey === "list" && (
          <InactiveEmployeesGrid
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "exitdetails" && (
          <InactiveEmployeeExitDetails
            row={selectedRow}
            onClose={handleClose}
            onTitleChange={handleTitleChange}
          />
        )}

        {activeKey === "rehire" && (
          <InactiveEmployeeRehireForm
            row={selectedRow}
            onClose={handleClose}
            onTitleChange={handleTitleChange}
          />
        )}
      </div>
    </div>
  );
}
