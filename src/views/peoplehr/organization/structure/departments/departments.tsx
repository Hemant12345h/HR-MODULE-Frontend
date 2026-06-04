"use client";

import React, { useEffect, useState } from "react";
import { useAppTheme } from "@/hooks/useAppTheme";
import { toast } from "react-toastify";

import ButtonGroup from "@/compos/other/ButtonGroup";
import { Building2, FolderPlus, FileText } from "lucide-react";

import DepartmentsGrid from "./forms/DepartmentsGrid";
import NewDepartmentForm from "./forms/NewDepartment";
import DepartmentsPDF from "./forms/PdfDepartments";

import { showConfirmToast } from "@/compos/other/ConfirmToast";

import { DepartmentAPI, Department } from "./api";

import type { DepartmentAction, DepartmentRow } from "./types";
import { normalizeDepartment } from "./api";

/* ---------- BUTTONS ---------- */

const buttons = [
  { key: "departments", label: "All Department's", icon: Building2 },
  { key: "newdepartment", label: "New Department", icon: FolderPlus },
  { key: "departmentspdf", label: "Department's Pdf", icon: FileText },
];

/* ---------- MAIN COMPONENT ---------- */

export default function Departments() {
  const { theme } = useAppTheme();

  const [activeKey, setActiveKey] =
    useState<"departments" | "newdepartment" | "departmentspdf">(
      "departments"
    );

  const [rows, setRows] = useState<DepartmentRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedRow, setSelectedRow] = useState<DepartmentRow | null>(null);

  const [deptFormCtx, setDeptFormCtx] = useState<{
    action: DepartmentAction;
    row: DepartmentRow | null;
  }>({
    action: "new",
    row: null,
  });

  const [deptPdfCtx, setDeptPdfCtx] = useState<{
    action: "view";
    row: DepartmentRow | null;
  }>({
    action: "view",
    row: null,
  });

  /* ---------------- LOAD ---------------- */

  const loadDepartments = async () => {
    try {
      setLoading(true);

      const data = await DepartmentAPI.list();

      setRows(data.map(normalizeDepartment));
    } catch (err) {
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  /* ---------------- ACTIONS ---------------- */

  const handleButtonClick = (key: string) => {
    if (
      key !== "departments" &&
      key !== "newdepartment" &&
      key !== "departmentspdf"
    ) return;

    setActiveKey(key);

    if (key === "newdepartment") {
      setDeptFormCtx({ action: "new", row: null });
    }

    if (key === "departmentspdf") {
      setDeptPdfCtx({ action: "view", row: selectedRow });
    }
  };


  const handleRowAction = (action: string, row: DepartmentRow) => {
    setSelectedRow(row);

    if (action === "view") {
      setDeptPdfCtx({ action: "view", row });
      setActiveKey("departmentspdf");
      return;
    }

    if (action === "edit") {
      setDeptFormCtx({ action: "edit", row });
      setActiveKey("newdepartment");
      return;
    }

    if (action === "delete") {
      showConfirmToast({
        title: "Delete Department?",
        message: `Delete ${row.department_code}?`,
        yesLabel: "Delete",
        noLabel: "Cancel",
        onYes: async () => {
          try {
            await DepartmentAPI.remove(row.department_id);
            toast.success("Deleted successfully");
            loadDepartments();
          } catch {
            toast.error("Delete failed");
          }
        },
      });
    }
  };

  const handleCloseForm = () => {
    setActiveKey("departments");
    loadDepartments();
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="w-full h-full flex flex-col bg-[hsl(var(--background))] " data-theme={theme}>
      {/* HEADER */}
      <div className="border-b px-3 py-2 flex justify-between">
        <h1 className="text-sm font-semibold">Departments</h1>

        <ButtonGroup
          buttons={buttons}
          activeKey={activeKey}
          onAction={handleButtonClick}
        />
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-auto">
        {activeKey === "departments" && (
          <DepartmentsGrid
            rows={rows}
            onRowAction={handleRowAction}
            selectedRow={selectedRow}
          />
        )}

        {activeKey === "newdepartment" && (
          <NewDepartmentForm
            action={deptFormCtx.action}
            row={deptFormCtx.row}
            onClose={handleCloseForm}
          />
        )}

        {activeKey === "departmentspdf" && (
          <DepartmentsPDF
            row={deptPdfCtx.row}
            onClose={handleCloseForm}
          />
        )}
      </div>
    </div>
  );
}