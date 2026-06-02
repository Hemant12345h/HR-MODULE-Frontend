// peoplehr/recruitment/onboarding/onboardingtemplates/forms/OnboardingTemplatePDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface OnboardingTemplatePdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function OnboardingTemplatePDF({ row, onClose }: OnboardingTemplatePdfProps) {
  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    template: {
      code: String((row?.templateCode as any) || "ONB-TPL-XXXX"),
      name: String((row?.templateName as any) || "Onboarding Template"),
      businessUnit: String((row?.businessUnit as any) || "Corporate"),
      category: String((row?.category as any) || "General"),
      status: String((row?.status as any) || "active"),
      isDefault: String((row?.isDefault as any) || "no"),
      version: String((row?.version as any) || "v1.0"),
      effectiveFrom: String((row?.effectiveFrom as any) || "2025-01-01"),
      owner: String((row?.owner as any) || "PeopleOps"),
      description: String((row?.description as any) || ""),
    },

    steps: Array.isArray((row as any)?.steps)
      ? ((row as any).steps as any[]).map((x, i) => ({
          sno: Number(x?.sno ?? i + 1),
          step: String(x?.step || ""),
          department: String(x?.department || ""),
          proofType: String(x?.proofType || "Task"),
          mandatory: String(x?.mandatory || "yes"),
          dueDays: Number(x?.dueDays ?? 0),
          remarks: String(x?.remarks || ""),
        }))
      : [
          { sno: 1, step: "Welcome email + joining instructions", department: "HR", proofType: "Task", mandatory: "yes", dueDays: 0, remarks: "" },
          { sno: 2, step: "Create employee ID & email", department: "IT", proofType: "Task", mandatory: "yes", dueDays: 0, remarks: "" },
          { sno: 3, step: "Collect signed NDA / offer acknowledgement", department: "HR", proofType: "Document", mandatory: "yes", dueDays: 1, remarks: "" },
          { sno: 4, step: "Access card / badge issue", department: "Admin", proofType: "Task", mandatory: "no", dueDays: 3, remarks: "" },
        ],
  };

  const total = data.steps.length;
  const mandatory = data.steps.filter((x) => String(x.mandatory).toLowerCase() === "yes").length;

  return (
    <PdfViewer title={`Onboarding_Template_${data.template.code}`} onClose={onClose}>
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
          <h1 className="text-3xl font-bold tracking-wide">Onboarding Template</h1>
          <p className="text-gray-600 text-sm mt-1">
            Template Code: <span className="font-semibold">{data.template.code}</span> • BU:{" "}
            <span className="font-semibold">{data.template.businessUnit}</span>
          </p>
        </div>

        <Section title="1. Template Details" />
        <Row label="Template Name" value={data.template.name} />
        <CompactRow leftLabel="Category" leftValue={data.template.category} rightLabel="Status" rightValue={data.template.status} />
        <CompactRow leftLabel="Version" leftValue={data.template.version} rightLabel="Effective From" rightValue={data.template.effectiveFrom} />
        <CompactRow leftLabel="Default" leftValue={String(data.template.isDefault).toUpperCase()} rightLabel="Owner" rightValue={data.template.owner} />
        <CompactRow leftLabel="Total / Mandatory" leftValue={`${total} / ${mandatory}`} rightLabel="Business Unit" rightValue={data.template.businessUnit} />

        {data.template.description ? (
          <>
            <Section title="2. Description" />
            <div className="text-sm border p-3 bg-gray-50 mb-6">{data.template.description}</div>
          </>
        ) : null}

        <Section title={data.template.description ? "3. Onboarding Steps" : "2. Onboarding Steps"} />

        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[42%]">Step / Task</th>
              <th className="border p-2 text-left w-[14%]">Department</th>
              <th className="border p-2 text-left w-[12%]">Proof</th>
              <th className="border p-2 text-left w-[10%]">Mandatory</th>
              <th className="border p-2 text-left w-[10%]">Due</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>

          <tbody>
            {data.steps.map((x) => (
              <tr key={x.sno}>
                <td className="border p-2">{x.sno}</td>
                <td className="border p-2">{x.step}</td>
                <td className="border p-2">{x.department}</td>
                <td className="border p-2">{x.proofType}</td>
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

(OnboardingTemplatePDF as any).formMeta = {
  title: "Template PDF",
  subtitle: "Print or download onboarding template steps.",
};

export default OnboardingTemplatePDF;
