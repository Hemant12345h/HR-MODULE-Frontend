// erp-frontend/src/views/org/org-structure/branches/branches.tsx
"use client";

import React, { useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import ButtonGroup from "@/compos/other/ButtonGroup";
import { GitBranch, MapPin, SquarePlus } from "lucide-react";

import BranchesGrid from "./forms/BranchesGrid";
import BranchForm from "./forms/BranchForm";
import LocationsGrid from "./forms/LocationsGrid";
import LocationForm from "./forms/LocationForm";

type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const buttons = [
  { key: "branches", label: "Branches", icon: GitBranch },
  { key: "newbranch", label: "Add Branch", icon: SquarePlus },
  { key: "locations", label: "Locations", icon: MapPin },
  { key: "newlocation", label: "Add Location", icon: SquarePlus },
];

const formMap: Record<string, FormComp | null> = {
  branches: null,
  newbranch: BranchForm as FormComp,
  locations: LocationsGrid as FormComp,
  newlocation: LocationForm as FormComp,
};

export default function BranchesPage() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] = useState<string>("branches");
  const [pageTitle, setPageTitle] = useState<string>("All Branches");
  const [pageSubtitle, setPageSubtitle] = useState<string>("Branches are created under Business Units.");

  const [selectedBranch, setSelectedBranch] = useState<RowData | null>(null);

  const [branchFormCtx, setBranchFormCtx] = useState<{ action: "new" | "edit"; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const [locationFormCtx, setLocationFormCtx] = useState<{ action: "new" | "edit"; row: RowData | null }>({
    action: "new",
    row: null,
  });

  const applyFormMeta = (key: string) => {
    const form = formMap[key];
    if (!form) {
      setPageTitle("All Branches");
      setPageSubtitle("Branches are created under Business Units.");
      return;
    }
    const meta = (form as FormComp).formMeta;
    if (!meta) return;
    setPageTitle(meta.title || "Branches & Locations");
    setPageSubtitle(meta.subtitle || "");
  };

  const goBranches = () => {
    setActiveKey("branches");
    setPageTitle("All Branches");
    setPageSubtitle("Branches are created under Business Units.");
  };

  const handleButtonClick = (key: string) => {
    setActiveKey(key);

    if (key === "branches") return goBranches();

    if (key === "newbranch") {
      setBranchFormCtx({ action: "new", row: null });
      applyFormMeta(key);
      return;
    }

    if (key === "newlocation") {
      setLocationFormCtx({ action: "new", row: null });
      applyFormMeta(key);
      return;
    }

    applyFormMeta(key);
  };

  const handleBranchAction = (action: "edit" | "locations" | "delete", row: RowData) => {
    setSelectedBranch(row);

    if (action === "edit") {
      setBranchFormCtx({ action: "edit", row });
      setActiveKey("newbranch");
      applyFormMeta("newbranch");
      return;
    }

    if (action === "locations") {
      setActiveKey("locations");
      applyFormMeta("locations");
      return;
    }
  };

  const handleLocationAction = (action: "edit" | "delete", row: RowData) => {
    if (action === "edit") {
      setLocationFormCtx({ action: "edit", row });
      setActiveKey("newlocation");
      applyFormMeta("newlocation");
    }
  };

  const onAddLocationQuick = () => {
    setLocationFormCtx({ action: "new", row: null });
    setActiveKey("newlocation");
    applyFormMeta("newlocation");
  };

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col" data-theme={theme}>
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-1", "md:flex-row md:items-center md:justify-between md:h-[40px] md:py-0")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-[11px] md:text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div className="flex flex-wrap gap-4">
            <ButtonGroup buttons={buttons} activeKey={activeKey} onAction={(key) => handleButtonClick(key)} />
          </div>
        </div>
      </div>

      <div className="flex-1 minh-0 overflow-auto">
        {activeKey === "branches" && <BranchesGrid selectedRow={selectedBranch} onRowAction={handleBranchAction} />}

        {activeKey === "newbranch" && (
          <BranchForm action={branchFormCtx.action} row={branchFormCtx.row} onClose={goBranches} />
        )}

        {activeKey === "locations" && (
          <LocationsGrid
            selectedBranch={selectedBranch}
            onNewLocation={onAddLocationQuick}
            onRowAction={handleLocationAction}
          />
        )}

        {activeKey === "newlocation" && (
          <LocationForm
            action={locationFormCtx.action}
            row={locationFormCtx.row}
            defaultBranchId={(selectedBranch as any)?.branchId || ""} // UUID
            onClose={() => setActiveKey("locations")}
          />
        )}
      </div>
    </div>
  );
}
