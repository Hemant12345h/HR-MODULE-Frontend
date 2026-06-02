// peoplehr/recruitment/onboarding/approvalsexceptions/forms/ApprovalsExceptionsPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface ApprovalsExceptionsPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

export default function ApprovalsExceptionsPDF({ row, onClose }: ApprovalsExceptionsPdfProps) {
  const history = Array.isArray((row as any)?.history) ? ((row as any).history as any[]) : [];

  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    req: {
      reqNo: String((row as any)?.reqNo || "AEX-XXXX-0000"),
      type: String((row as any)?.type || "—"),
      status: String((row as any)?.status || "—"),
      priority: String((row as any)?.priority || "—"),
      category: String((row as any)?.category || "—"),

      caseNo: String((row as any)?.caseNo || "—"),
      candidateName: String((row as any)?.candidateName || "—"),
      businessUnit: String((row as any)?.businessUnit || "—"),

      requestedBy: String((row as any)?.requestedBy || "—"),
      requestedOn: String((row as any)?.requestedOn || "—"),
      approverRole: String((row as any)?.approverRole || "—"),
      dueBy: String((row as any)?.dueBy || "—"),

      subject: String((row as any)?.subject || "—"),
      reason: String((row as any)?.reason || "—"),

      decision: String((row as any)?.decision || ""),
      decidedBy: String((row as any)?.decidedBy || ""),
      decidedOn: String((row as any)?.decidedOn || ""),
      decisionRemarks: String((row as any)?.decisionRemarks || ""),
    },

    history: history.map((x) => ({
      when: String(x?.when || ""),
      by: String(x?.by || ""),
      action: String(x?.action || ""),
      remarks: String(x?.remarks || ""),
    })),
  };

  return (
    <PdfViewer title={`Approvals_Exceptions_${data.req.reqNo}`} onClose={onClose}>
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
          <h1 className="text-3xl font-bold tracking-wide">Approval / Exception Request</h1>
          <p className="text-gray-600 text-sm mt-1">
            Req No: <span className="font-semibold">{data.req.reqNo}</span> • Case:{" "}
            <span className="font-semibold">{data.req.caseNo}</span>
          </p>
        </div>

        <Section title="1. Request Summary" />
        <CompactRow leftLabel="Type" leftValue={data.req.type} rightLabel="Status" rightValue={data.req.status} />
        <CompactRow leftLabel="Category" leftValue={data.req.category} rightLabel="Priority" rightValue={data.req.priority} />
        <CompactRow leftLabel="Candidate" leftValue={data.req.candidateName} rightLabel="Business Unit" rightValue={data.req.businessUnit} />
        <CompactRow leftLabel="Requested By" leftValue={data.req.requestedBy} rightLabel="Requested On" rightValue={data.req.requestedOn} />
        <CompactRow leftLabel="Approver Role" leftValue={data.req.approverRole} rightLabel="Due By" rightValue={data.req.dueBy} />

        <Section title="2. Subject & Reason" />
        <Row label="Subject" value={data.req.subject} />
        <div className="text-sm border p-3 bg-gray-50 mb-6">{data.req.reason}</div>

        <Section title="3. Decision (if any)" />
        <Row label="Decision" value={data.req.decision ? data.req.decision : "—"} />
        <CompactRow leftLabel="Decided By" leftValue={data.req.decidedBy || "—"} rightLabel="Decided On" rightValue={data.req.decidedOn || "—"} />
        <Row label="Decision Remarks" value={data.req.decisionRemarks || "—"} />

        <Section title="4. History" />
        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[22%]">When</th>
              <th className="border p-2 text-left w-[18%]">By</th>
              <th className="border p-2 text-left w-[25%]">Action</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {data.history.length ? (
              data.history.map((x, i) => (
                <tr key={i}>
                  <td className="border p-2">{x.when || "—"}</td>
                  <td className="border p-2">{x.by || "—"}</td>
                  <td className="border p-2">{x.action || "—"}</td>
                  <td className="border p-2">{x.remarks || "—"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="border p-3 text-sm text-gray-500" colSpan={4}>
                  No history.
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

(ApprovalsExceptionsPDF as any).formMeta = {
  title: "Request PDF",
  subtitle: "Printable approval/exception request snapshot.",
};
