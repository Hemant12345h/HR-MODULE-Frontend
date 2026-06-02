// peoplehr/recruitment/onboarding/probationmanagement/forms/ProbationManagementPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface ProbationManagementPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function ProbationManagementPDF({ row, onClose }: ProbationManagementPdfProps) {
  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    plan: {
      code: String((row?.planCode as any) || "PROB-XXXX"),
      name: String((row?.planName as any) || "Probation Plan"),
      businessUnit: String((row?.businessUnit as any) || "Corporate"),
      category: String((row?.category as any) || "General"),
      status: String((row?.status as any) || "active"),
      isDefault: String((row?.isDefault as any) || "no"),
      effectiveFrom: String((row?.effectiveFrom as any) || "2025-01-01"),
      durationDays: Number((row?.durationDays as any) ?? 90),
      owner: String((row?.owner as any) || "HRBP"),
      notes: String((row?.notes as any) || ""),
    },

    milestones: Array.isArray((row as any)?.milestones)
      ? ((row as any).milestones as any[]).map((x, i) => ({
          sno: Number(x?.sno ?? i + 1),
          milestone: String(x?.milestone || ""),
          dayNo: Number(x?.dayNo ?? 0),
          reviewer: String(x?.reviewer || ""),
          mandatory: String(x?.mandatory || "yes"),
          criteria: String(x?.criteria || ""),
          remarks: String(x?.remarks || ""),
        }))
      : [
          { sno: 1, milestone: "30-Day Check-in", dayNo: 30, reviewer: "Hiring Manager", mandatory: "yes", criteria: "Role understanding, attendance, communication", remarks: "" },
          { sno: 2, milestone: "60-Day Check-in", dayNo: 60, reviewer: "Hiring Manager", mandatory: "yes", criteria: "Delivery, teamwork, initiative", remarks: "" },
          { sno: 3, milestone: "90-Day Confirmation Review", dayNo: 90, reviewer: "HRBP", mandatory: "yes", criteria: "Overall performance + recommendation", remarks: "" },
        ],
  };

  const total = data.milestones.length;
  const mandatory = data.milestones.filter((x) => String(x.mandatory).toLowerCase() === "yes").length;

  return (
    <PdfViewer title={`Probation_Plan_${data.plan.code}`} onClose={onClose}>
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none print:opacity-20 opacity-10 select-none">
        <img src={data.orgLogo} className="w-[60%] opacity-10" style={{ filter: "blur(1px)" }} />
      </div>

      <Card className="relative p-10 max-w-4xl mx-auto bg-white text-black shadow-lg print:shadow-none rounded-none">
        <header className="flex justify-between items-center border-b pb-5 relative z-10">
          <img src={data.orgLogo} className="h-20" />
          <div className="text-right">
            <div className="text-2xl font-bold">{data.orgName}</div>
            <div className="text-sm text-gray-600">{data.tagline}</div>
            <div className="mt-2 text-sm">{data.address}</div>
            <div className="text-sm">{data.contact}</div>
          </div>
        </header>

        <div className="text-center mt-8 mb-8">
          <h1 className="text-3xl font-bold tracking-wide">Probation Plan</h1>
          <p className="text-gray-600 text-sm mt-1">
            Code: <span className="font-semibold">{data.plan.code}</span> • BU:{" "}
            <span className="font-semibold">{data.plan.businessUnit}</span>
          </p>
        </div>

        <Section title="1. Plan Details" />
        <Row label="Plan Name" value={data.plan.name} />
        <CompactRow leftLabel="Category" leftValue={data.plan.category} rightLabel="Status" rightValue={data.plan.status} />
        <CompactRow leftLabel="Duration (days)" leftValue={data.plan.durationDays} rightLabel="Effective From" rightValue={data.plan.effectiveFrom} />
        <CompactRow leftLabel="Default" leftValue={String(data.plan.isDefault).toUpperCase()} rightLabel="Owner" rightValue={data.plan.owner} />
        <CompactRow leftLabel="Total / Mandatory" leftValue={`${total} / ${mandatory}`} rightLabel="Business Unit" rightValue={data.plan.businessUnit} />

        {data.plan.notes ? (
          <>
            <Section title="2. Notes" />
            <div className="text-sm border p-3 bg-gray-50 mb-6">{data.plan.notes}</div>
          </>
        ) : null}

        <Section title={data.plan.notes ? "3. Milestones" : "2. Milestones"} />

        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[26%]">Milestone</th>
              <th className="border p-2 text-left w-[10%]">Day</th>
              <th className="border p-2 text-left w-[16%]">Reviewer</th>
              <th className="border p-2 text-left w-[10%]">Mandatory</th>
              <th className="border p-2 text-left w-[20%]">Criteria</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>

          <tbody>
            {data.milestones.map((x) => (
              <tr key={x.sno}>
                <td className="border p-2">{x.sno}</td>
                <td className="border p-2">{x.milestone}</td>
                <td className="border p-2">{Number.isFinite(x.dayNo) ? x.dayNo : ""}</td>
                <td className="border p-2">{x.reviewer}</td>
                <td className="border p-2">{String(x.mandatory).toLowerCase() === "yes" ? "Yes" : "No"}</td>
                <td className="border p-2">{x.criteria}</td>
                <td className="border p-2">{x.remarks || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between mt-10 relative z-10">
          <div className="w-[45%] h-28 border p-3 flex items-center justify-center text-xs text-gray-600">Company Stamp</div>
          <div className="w-[45%] h-28 border p-3 flex flex-col justify-end text-xs">
            <div className="mb-2 border-b w-full"></div>
            <div className="text-center">Authorised Signature</div>
          </div>
        </div>

        <footer className="mt-10 text-center text-xs text-gray-500 border-t pt-4">
          Internal Document • Generated by SaiDam PeopleHR Suite
        </footer>
      </Card>
    </PdfViewer>
  );
}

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

(ProbationManagementPDF as any).formMeta = {
  title: "Plan PDF",
  subtitle: "Print or download probation plan details.",
};

export default ProbationManagementPDF;
