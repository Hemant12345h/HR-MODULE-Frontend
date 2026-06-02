// peoplehr/recruitment/recruitment/prejoiningchecklist/PreJoiningChecklistPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface PreJoiningChecklistPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function PreJoiningChecklistPDF({ row, onClose }: PreJoiningChecklistPdfProps) {
  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    checklist: {
      code: String((row?.checklistCode as any) || "PJC-XXXX"),
      name: String((row?.checklistName as any) || "Pre-Joining Checklist"),
      businessUnit: String((row?.businessUnit as any) || "Corporate"),
      category: String((row?.category as any) || "General"),
      status: String((row?.status as any) || "active"),
      isDefault: String((row?.isDefault as any) || "no"),
      effectiveFrom: String((row?.effectiveFrom as any) || "2025-01-01"),
      owner: String((row?.owner as any) || "HR Operations"),
      notes: String((row?.notes as any) || ""),
    },

    items: Array.isArray((row as any)?.items)
      ? ((row as any).items as any[]).map((x, i) => ({
          sno: Number(x?.sno ?? i + 1),
          item: String(x?.item || ""),
          category: String(x?.category || ""),
          mandatory: String(x?.mandatory || "yes"),
          dueDays: Number(x?.dueDays ?? 0),
          remarks: String(x?.remarks || ""),
        }))
      : [
          { sno: 1, item: "Aadhaar Card Copy", category: "Document", mandatory: "yes", dueDays: 0, remarks: "" },
          { sno: 2, item: "PAN Card Copy", category: "Document", mandatory: "yes", dueDays: 0, remarks: "" },
          { sno: 3, item: "Education Certificates", category: "Document", mandatory: "yes", dueDays: 3, remarks: "" },
          { sno: 4, item: "Bank Account Details", category: "Payroll", mandatory: "yes", dueDays: 2, remarks: "" },
        ],
  };

  const total = data.items.length;
  const mandatory = data.items.filter((x) => String(x.mandatory).toLowerCase() === "yes").length;

  return (
    <PdfViewer title={`PreJoining_Checklist_${data.checklist.code}`} onClose={onClose}>
      {/* WATERMARK */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none print:opacity-20 opacity-10 select-none">
        <img src={data.orgLogo} className="w-[60%] opacity-10" style={{ filter: "blur(1px)" }} />
      </div>

      <Card className="relative p-10 max-w-4xl mx-auto bg-white text-black shadow-lg print:shadow-none rounded-none">
        {/* HEADER */}
        <header className="flex justify-between items-center border-b pb-5 relative z-10">
          <img src={data.orgLogo} className="h-20" />
          <div className="text-right">
            <div className="text-2xl font-bold">{data.orgName}</div>
            <div className="text-sm text-gray-600">{data.tagline}</div>
            <div className="mt-2 text-sm">{data.address}</div>
            <div className="text-sm">{data.contact}</div>
          </div>
        </header>

        {/* TITLE */}
        <div className="text-center mt-8 mb-8">
          <h1 className="text-3xl font-bold tracking-wide">Pre-Joining Checklist</h1>
          <p className="text-gray-600 text-sm mt-1">
            Checklist Code: <span className="font-semibold">{data.checklist.code}</span> • BU:{" "}
            <span className="font-semibold">{data.checklist.businessUnit}</span>
          </p>
        </div>

        {/* SECTION 1 */}
        <Section title="1. Checklist Details" />
        <Row label="Checklist Name" value={data.checklist.name} />
        <CompactRow leftLabel="Category" leftValue={data.checklist.category} rightLabel="Status" rightValue={data.checklist.status} />
        <CompactRow
          leftLabel="Default"
          leftValue={String(data.checklist.isDefault).toUpperCase()}
          rightLabel="Effective From"
          rightValue={data.checklist.effectiveFrom}
        />
        <CompactRow leftLabel="Owner" leftValue={data.checklist.owner} rightLabel="Total / Mandatory" rightValue={`${total} / ${mandatory}`} />

        {data.checklist.notes ? (
          <>
            <Section title="2. Notes" />
            <div className="text-sm border p-3 bg-gray-50 mb-6">{data.checklist.notes}</div>
          </>
        ) : null}

        {/* SECTION 2 */}
        <Section title={data.checklist.notes ? "3. Checklist Items" : "2. Checklist Items"} />

        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[44%]">Item</th>
              <th className="border p-2 text-left w-[16%]">Category</th>
              <th className="border p-2 text-left w-[12%]">Mandatory</th>
              <th className="border p-2 text-left w-[12%]">Due (Days)</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>

          <tbody>
            {data.items.map((x) => (
              <tr key={x.sno}>
                <td className="border p-2">{x.sno}</td>
                <td className="border p-2">{x.item}</td>
                <td className="border p-2">{x.category}</td>
                <td className="border p-2">{String(x.mandatory).toLowerCase() === "yes" ? "Yes" : "No"}</td>
                <td className="border p-2">{Number.isFinite(x.dueDays) ? x.dueDays : ""}</td>
                <td className="border p-2">{x.remarks || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* SIGNATURE + STAMP AREA */}
        <div className="flex justify-between mt-10 relative z-10">
          <div className="w-[45%] h-28 border p-3 flex items-center justify-center text-xs text-gray-600">
            Company Stamp
          </div>

          <div className="w-[45%] h-28 border p-3 flex flex-col justify-end text-xs">
            <div className="mb-2 border-b w-full"></div>
            <div className="text-center">Authorised Signature</div>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="mt-10 text-center text-xs text-gray-500 border-t pt-4">
          Internal Document • Generated by SaiDam PeopleHR Suite
        </footer>
      </Card>
    </PdfViewer>
  );
}

/* ---------------- SUB COMPONENTS ---------------- */

function Section({ title }: { title: string }) {
  return (
    <h3 className="mt-8 mb-3 bg-gray-100 px-3 py-2 border-l-4 border-red-600 text-base font-semibold">
      {title}
    </h3>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <table className="w-full border-collapse text-sm mb-1">
      <tbody>
        <tr>
          <td className="border p-2 w-[32%] font-semibold bg-gray-50">{label}</td>
          <td className="border p-2">{value}</td>
        </tr>
      </tbody>
    </table>
  );
}

function CompactRow({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
}: {
  leftLabel: string;
  leftValue: any;
  rightLabel: string;
  rightValue: any;
}) {
  return (
    <table className="w-full border-collapse text-sm mb-1">
      <tbody>
        <tr>
          <td className="border p-2 w-[20%] font-semibold bg-gray-50">{leftLabel}</td>
          <td className="border p-2 w-[30%]">{leftValue}</td>
          <td className="border p-2 w-[20%] font-semibold bg-gray-50">{rightLabel}</td>
          <td className="border p-2">{rightValue}</td>
        </tr>
      </tbody>
    </table>
  );
}

(PreJoiningChecklistPDF as any).formMeta = {
  title: "Checklist PDF",
  subtitle: "Print or download pre-joining checklist template.",
};

export default PreJoiningChecklistPDF;
