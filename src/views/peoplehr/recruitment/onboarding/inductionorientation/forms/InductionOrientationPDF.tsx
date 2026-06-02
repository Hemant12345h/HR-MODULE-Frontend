// peoplehr/recruitment/onboarding/inductionorientation/forms/InductionOrientationPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface InductionOrientationPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function InductionOrientationPDF({ row, onClose }: InductionOrientationPdfProps) {
  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    session: {
      code: String((row?.sessionCode as any) || "IND-XXXX"),
      title: String((row?.sessionTitle as any) || "Induction Session"),
      businessUnit: String((row?.businessUnit as any) || "Corporate"),
      category: String((row?.category as any) || "General"),
      status: String((row?.status as any) || "active"),
      isDefault: String((row?.isDefault as any) || "no"),
      effectiveFrom: String((row?.effectiveFrom as any) || "2025-01-01"),
      trainer: String((row?.trainer as any) || "HR"),
      location: String((row?.location as any) || "HQ"),
      durationMins: Number((row?.durationMins as any) ?? 60),
      notes: String((row?.notes as any) || ""),
    },

    agenda: Array.isArray((row as any)?.agenda)
      ? ((row as any).agenda as any[]).map((x, i) => ({
          sno: Number(x?.sno ?? i + 1),
          topic: String(x?.topic || ""),
          owner: String(x?.owner || ""),
          mins: Number(x?.mins ?? 0),
          mandatory: String(x?.mandatory || "yes"),
          materials: String(x?.materials || ""),
        }))
      : [
          { sno: 1, topic: "Welcome + introductions", owner: "HR", mins: 10, mandatory: "yes", materials: "" },
          { sno: 2, topic: "Company overview + culture", owner: "HR", mins: 20, mandatory: "yes", materials: "Deck / Video" },
          { sno: 3, topic: "Policies + compliance briefing", owner: "HR", mins: 15, mandatory: "yes", materials: "Policy PDF" },
          { sno: 4, topic: "IT access + tools setup", owner: "IT", mins: 15, mandatory: "no", materials: "Checklist" },
        ],
  };

  const total = data.agenda.length;
  const mandatory = data.agenda.filter((x) => String(x.mandatory).toLowerCase() === "yes").length;
  const totalMins = data.agenda.reduce((sum, x) => sum + (Number(x.mins ?? 0) || 0), 0);

  return (
    <PdfViewer title={`Induction_Session_${data.session.code}`} onClose={onClose}>
      {/* WATERMARK */}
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
          <h1 className="text-3xl font-bold tracking-wide">Induction & Orientation</h1>
          <p className="text-gray-600 text-sm mt-1">
            Code: <span className="font-semibold">{data.session.code}</span> • BU:{" "}
            <span className="font-semibold">{data.session.businessUnit}</span>
          </p>
        </div>

        <Section title="1. Session Details" />
        <Row label="Session Title" value={data.session.title} />
        <CompactRow leftLabel="Category" leftValue={data.session.category} rightLabel="Status" rightValue={data.session.status} />
        <CompactRow leftLabel="Trainer" leftValue={data.session.trainer} rightLabel="Location" rightValue={data.session.location} />
        <CompactRow leftLabel="Duration (mins)" leftValue={data.session.durationMins} rightLabel="Effective From" rightValue={data.session.effectiveFrom} />
        <CompactRow leftLabel="Total / Mandatory" leftValue={`${total} / ${mandatory}`} rightLabel="Agenda mins" rightValue={totalMins} />

        {data.session.notes ? (
          <>
            <Section title="2. Notes" />
            <div className="text-sm border p-3 bg-gray-50 mb-6">{data.session.notes}</div>
          </>
        ) : null}

        <Section title={data.session.notes ? "3. Agenda" : "2. Agenda"} />

        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[46%]">Topic</th>
              <th className="border p-2 text-left w-[14%]">Owner</th>
              <th className="border p-2 text-left w-[10%]">Minutes</th>
              <th className="border p-2 text-left w-[12%]">Mandatory</th>
              <th className="border p-2 text-left">Materials</th>
            </tr>
          </thead>

          <tbody>
            {data.agenda.map((x) => (
              <tr key={x.sno}>
                <td className="border p-2">{x.sno}</td>
                <td className="border p-2">{x.topic}</td>
                <td className="border p-2">{x.owner}</td>
                <td className="border p-2">{Number.isFinite(x.mins) ? x.mins : ""}</td>
                <td className="border p-2">{String(x.mandatory).toLowerCase() === "yes" ? "Yes" : "No"}</td>
                <td className="border p-2">{x.materials || ""}</td>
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

(InductionOrientationPDF as any).formMeta = {
  title: "Session PDF",
  subtitle: "Print or download induction/orientation session details.",
};

export default InductionOrientationPDF;
