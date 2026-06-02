// peoplehr/recruitment/onboarding/onboardingworkspace/forms/OnboardingWorkspacePDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface OnboardingWorkspacePdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

export default function OnboardingWorkspacePDF({ row, onClose }: OnboardingWorkspacePdfProps) {
  const t = (row as any)?.templates || {};
  const logs = Array.isArray((row as any)?.activityLogs) ? ((row as any).activityLogs as any[]) : [];

  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    case: {
      caseNo: String((row?.caseNo as any) || "ONB-XXXX-0000"),
      candidateName: String((row?.candidateName as any) || "—"),
      businessUnit: String((row?.businessUnit as any) || "—"),
      stage: String((row?.stage as any) || "—"),
      joiningDate: String((row?.joiningDate as any) || "—"),
      manager: String((row?.manager as any) || "—"),
      hrOwner: String((row?.hrOwner as any) || "—"),
      templates: {
        checklist: String(t.checklist || "—"),
        formalities: String(t.formalities || "—"),
        induction: String(t.induction || "—"),
        probation: String(t.probation || "—"),
      },
    },

    logs: logs.map((x, i) => ({
      sno: Number(x?.sno ?? i + 1),
      phase: String(x?.phase || ""),
      activity: String(x?.activity || ""),
      status: String(x?.status || ""),
      doneBy: String(x?.doneBy || ""),
      doneOn: String(x?.doneOn || ""),
      remarks: String(x?.remarks || ""),
    })),
  };

  return (
    <PdfViewer title={`Onboarding_Workspace_${data.case.caseNo}`} onClose={onClose}>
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
          <h1 className="text-3xl font-bold tracking-wide">Onboarding Workspace</h1>
          <p className="text-gray-600 text-sm mt-1">
            Case No: <span className="font-semibold">{data.case.caseNo}</span> •{" "}
            <span className="font-semibold">{data.case.candidateName}</span>
          </p>
        </div>

        <Section title="1. Case Summary" />
        <CompactRow leftLabel="Business Unit" leftValue={data.case.businessUnit} rightLabel="Stage" rightValue={data.case.stage} />
        <CompactRow leftLabel="Joining Date" leftValue={data.case.joiningDate} rightLabel="Manager" rightValue={data.case.manager} />
        <CompactRow leftLabel="HR Owner" leftValue={data.case.hrOwner} rightLabel="Checklist Template" rightValue={data.case.templates.checklist} />
        <CompactRow leftLabel="Formalities Template" leftValue={data.case.templates.formalities} rightLabel="Induction Template" rightValue={data.case.templates.induction} />
        <Row label="Probation Plan" value={data.case.templates.probation} />

        <Section title="2. Activity Timeline" />
        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[16%]">Phase</th>
              <th className="border p-2 text-left w-[36%]">Activity</th>
              <th className="border p-2 text-left w-[12%]">Status</th>
              <th className="border p-2 text-left w-[14%]">Done By</th>
              <th className="border p-2 text-left w-[14%]">Done On</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {data.logs.length ? (
              data.logs.map((x) => (
                <tr key={x.sno}>
                  <td className="border p-2">{x.sno}</td>
                  <td className="border p-2">{x.phase}</td>
                  <td className="border p-2">{x.activity}</td>
                  <td className="border p-2">{x.status}</td>
                  <td className="border p-2">{x.doneBy}</td>
                  <td className="border p-2">{x.doneOn}</td>
                  <td className="border p-2">{x.remarks}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="border p-3 text-sm text-gray-500" colSpan={7}>
                  No activity logs available.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <footer className="mt-10 text-center text-xs text-gray-500 border-t pt-4">
          Internal Document • Generated by SaiDam PeopleHR Suite
        </footer>
      </Card>
    </PdfViewer>
  );
}

function Section({ title }: { title: string }) {
  return <h3 className="mt-8 mb-3 bg-gray-100 px-3 py-2 border-l-4 border-red-600 text-base font-semibold">{title}</h3>;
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

(OnboardingWorkspacePDF as any).formMeta = { title: "Workspace PDF", subtitle: "Printable snapshot of workspace timeline." };
