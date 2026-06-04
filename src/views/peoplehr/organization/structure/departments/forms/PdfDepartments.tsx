
"use client";

import type { DepartmentRow } from "../types";

export interface UnitsPdfProps {
  row?: DepartmentRow | null;
  onClose?: () => void;
}

function DepartmentsPDF({
  row,
}: UnitsPdfProps) {
  if (!row) {
    return (
      <div className="p-6">
        No Department Selected
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="border rounded-md overflow-hidden bg-white">
        <table className="w-full border-collapse">
          <tbody>
            <tr className="border-b">
              <td className="p-3 font-semibold w-64">
                Department Code
              </td>
              <td className="p-3">
                {row.department_code}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                Department Name
              </td>
              <td className="p-3">
                {row.department_name}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                Short Name
              </td>
              <td className="p-3">
                {row.short_name}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                Status
              </td>
              <td className="p-3">
                {row.status}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                Cost Center ID
              </td>
              <td className="p-3">
                {row.cost_center_id ?? "-"}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                HOD Employee ID
              </td>
              <td className="p-3">
                {row.hod_employee_id ?? "-"}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                Department Email
              </td>
              <td className="p-3">
                {row.department_email || "-"}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-semibold">
                Department Phone
              </td>
              <td className="p-3">
                {row.department_phone || "-"}
              </td>
            </tr>

            <tr>
              <td className="p-3 font-semibold">
                Description
              </td>
              <td className="p-3">
                {row.department_description || "-"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

DepartmentsPDF.formMeta = {
  title: "Department Details",
  subtitle: "View department information",
};

export default DepartmentsPDF;
// "use client";

// import type { RowData } from "@/compos/DataTablePro/types";

// export interface UnitsPdfProps {
//   row?: RowData | null;
//   onClose?: () => void; 
// }


// function DepartmentsPDF({ row, onClose }: UnitsPdfProps) {

//   return <div className="p-6">Dummy Department PDF</div>;

// }

// DepartmentsPDF.formMeta = {
//   title: "Cost Center PDF",
//   subtitle: "Print or download cost center details.",
// };

// export default DepartmentsPDF;
