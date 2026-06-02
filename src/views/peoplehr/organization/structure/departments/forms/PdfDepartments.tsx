"use client";

import type { RowData } from "@/compos/DataTablePro/types";

export interface UnitsPdfProps {
  row?: RowData | null;
  onClose?: () => void; 
}


function DepartmentsPDF({ row, onClose }: UnitsPdfProps) {

  return <div className="p-6">Dummy Department PDF</div>;

}

DepartmentsPDF.formMeta = {
  title: "Cost Center PDF",
  subtitle: "Print or download cost center details.",
};

export default DepartmentsPDF;
