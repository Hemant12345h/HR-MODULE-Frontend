"use client";

import type { RowData } from "@/compos/DataTablePro/types";

export interface UnitsPdfProps {
  row?: RowData | null;
  onClose?: () => void; 
}


function CostCenterPDF({ row, onClose }: UnitsPdfProps) {

  return <div className="p-6">Dummy Cost Center PDF</div>;

}

CostCenterPDF.formMeta = {
  title: "Cost Center PDF",
  subtitle: "Print or download cost center details.",
};

export default CostCenterPDF;
