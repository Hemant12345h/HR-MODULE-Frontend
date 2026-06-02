// peoplehr/recruitment/onboarding/onboardingcases/forms/OnboardingCasesPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface OnboardingCasesPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function OnboardingCasesPDF({ row, onClose }: OnboardingCasesPdfProps) {
  const t = (row as any)?.templates || {};

  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    case: {
      caseNo: String((row?.caseNo as any) || "ONB-XXXX-0000"),
      status: String((row?.status as any) || "active"),
      stage: String((row?.stage as any) || "PRE_JOINING"),
      businessUnit: String((row?.businessUnit as any) || "Corporate"),

      candidateName: String((row?.candidateName as any) || "Candidate Name"),
      position: String((row?.position as any) || "—"),
      joiningDate: String((row?.joiningDate as any) || "2025-01-01"),
      manager: String((row?.manager as any) || "—"),
      hrOwner: String((row?.hrOwner as any) || "—"),
      progress: Number((row as any)?.progress ?? 0),

      templates: {
        checklist: String(t.checklist || (row as any)?.checklistTemplate || "—"),
        formalities: String(t.formalities || (row as any)?.joiningFormalitiesTemplate || "—"),
        induction: String(t.induction || (row as any)?.inductionTemplate || "—"),
        probation: String(t.probation || (row as any)?.probationTemplate || "—"),
      },

      notes: String((row?.notes as any) || ""),
    },

    tasks: Array.isArray((row as any)?.tasks)
      ? ((row as any).tasks as any[]).map((x, i) => ({
          sno: Number(x?.sno ?? i + 1),
          phase: String(x?.phase || ""),
          task: String(x?.task || ""),
          owner: String(x?.owner || ""),
          dueDate: String(x?.dueDate || ""),
          status: String(x?.status || ""),
          mandatory: String(x?.mandatory || "yes"),
          remarks: String(x?.remarks || ""),
        }))
      : [
          { sno: 1, phase: "PRE_JOINING", task: "Collect Aadhaar + PAN copies", owner: "Candidate", dueDate: "2025-02-05", status: "PENDING", mandatory: "yes", remarks: "" },
          { sno: 2, phase: "PRE_JOINING", task: "Verify education certificates", owner: "HR", dueDate: "2025-02-07", status: "PENDING", mandatory: "yes", remarks: "" },
          { sno: 3, phase: "JOINING_DAY", task: "Policy acknowledgement + NDA", owner: "Candidate", dueDate: "2025-02-10", status: "PENDING", mandatory: "yes", remarks: "" },
        ],
  };

  const total = data.tasks.length;
  const done = data.tasks.filter((x) => String(x.status).toUpperCase() === "DONE").length;

  return (
    <PdfViewer title={`Onboarding_Case_${data.case.caseNo}`} onClose={onClose}>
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
          <h1 className="text-3xl font-bold tracking-wide">Onboarding Case</h1>
          <p className="text-gray-600 text-sm mt-1">
            Case No: <span className="font-semibold">{data.case.caseNo}</span> • BU:{" "}
            <span className="font-semibold">{data.case.businessUnit}</span>
          </p>
        </div>

        <Section title="1. Case Details" />
        <Row label="Candidate Name" value={data.case.candidateName} />
        <CompactRow leftLabel="Status" leftValue={data.case.status} rightLabel="Stage" rightValue={data.case.stage} />
        <CompactRow leftLabel="Position" leftValue={data.case.position} rightLabel="Joining Date" rightValue={data.case.joiningDate} />
        <CompactRow leftLabel="Manager" leftValue={data.case.manager} rightLabel="HR Owner" rightValue={data.case.hrOwner} />
        <CompactRow leftLabel="Progress" leftValue={`${data.case.progress || 0}%`} rightLabel="Tasks Done" rightValue={`${done} / ${total}`} />

        <Section title="2. Template Assignment" />
        <CompactRow leftLabel="Pre-Joining Checklist" leftValue={data.case.templates.checklist} rightLabel="Joining Formalities" rightValue={data.case.templates.formalities} />
        <CompactRow leftLabel="Induction Template" leftValue={data.case.templates.induction} rightLabel="Probation Plan" rightValue={data.case.templates.probation} />

        {data.case.notes ? (
          <>
            <Section title="3. Notes" />
            <div className="text-sm border p-3 bg-gray-50 mb-6">{data.case.notes}</div>
          </>
        ) : null}

        <Section title={data.case.notes ? "4. Tasks" : "3. Tasks"} />

        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[6%]">S.No</th>
              <th className="border p-2 text-left w-[14%]">Phase</th>
              <th className="border p-2 text-left w-[34%]">Task</th>
              <th className="border p-2 text-left w-[12%]">Owner</th>
              <th className="border p-2 text-left w-[12%]">Due</th>
              <th className="border p-2 text-left w-[10%]">Status</th>
              <th className="border p-2 text-left w-[10%]">Mandatory</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>

          <tbody>
            {data.tasks.map((x) => (
              <tr key={x.sno}>
                <td className="border p-2">{x.sno}</td>
                <td className="border p-2">{x.phase}</td>
                <td className="border p-2">{x.task}</td>
                <td className="border p-2">{x.owner}</td>
                <td className="border p-2">{x.dueDate}</td>
                <td className="border p-2">{x.status}</td>
                <td className="border p-2">{String(x.mandatory).toLowerCase() === "yes" ? "Yes" : "No"}</td>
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

(OnboardingCasesPDF as any).formMeta = {
  title: "Case PDF",
  subtitle: "Print or download onboarding case details.",
};

export default OnboardingCasesPDF;
