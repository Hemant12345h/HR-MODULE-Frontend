//HrFrontend\src\views\peoplehr\organization\structure\designations\forms\PdfDesignations.tsx

"use client";

import type { RowData } from "@/compos/DataTablePro/types";

export interface UnitsPdfProps {
  row?: RowData | null;
  onClose?: () => void; 
}


function DesignationsPdf({ row, onClose }: UnitsPdfProps) {

  return <div className="p-6">Dummy Designation PDF</div>;

}

DesignationsPdf.formMeta = {
  title: "Cost Center PDF",
  subtitle: "Print or download cost center details.",
};

export default DesignationsPdf;
