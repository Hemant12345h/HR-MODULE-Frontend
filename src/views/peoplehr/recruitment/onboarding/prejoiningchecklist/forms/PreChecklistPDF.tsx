// peoplehr/onboarding/prechecklist/PreChecklistPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface PreChecklistPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function PreChecklistPDF({ row, onClose }: PreChecklistPdfProps) {
  const org = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",
  };

  const exec = {
    execCode: String((row?.execCode as any) || "PJE-XXXX"),
    status: String((row?.status as any) || "open"),
    businessUnit: String((row?.businessUnit as any) || "Corporate"),
    offerCode: String((row?.offerCode as any) || "OFF-XXXX"),
    joiningDate: String((row?.joiningDate as any) || "YYYY-MM-DD"),
    owner: String((row?.owner as any) || "HR Ops"),

    candidateCode: String((row?.candidateCode as any) || "CAND-XXXX"),
    candidateName: String((row?.candidateName as any) || "Candidate Name"),
    candidateEmail: String((row?.candidateEmail as any) || ""),

    templateCode: String((row?.templateCode as any) || "PJC-XXXX"),
    templateName: String((row?.templateName as any) || "Checklist Template"),
    notes: String((row?.notes as any) || ""),
  };

  const items = Array.isArray((row as any)?.items)
    ? ((row as any).items as any[]).map((x, i) => ({
        sno: Number(x?.sno ?? i + 1),
        item: String(x?.item || ""),
        category: String(x?.category || ""),
        mandatory: String(x?.mandatory || "yes"),
        dueDays: Number(x?.dueDays ?? 0),
        status: String(x?.status || "pending"),
        receivedOn: String(x?.receivedOn || ""),
        verifiedBy: String(x?.verifiedBy || ""),
        evidenceRef: String(x?.evidenceRef || ""),
        remarks: String(x?.remarks || ""),
      }))
    : [
        { sno: 1, item: "Aadhaar Card Copy", category: "Document", mandatory: "yes", dueDays: 0, status: "verified", receivedOn: "2025-12-20", verifiedBy: "HR Ops", evidenceRef: "DOC-1123", remarks: "" },
        { sno: 2, item: "PAN Card Copy", category: "Document", mandatory: "yes", dueDays: 0, status: "received", receivedOn: "2025-12-21", verifiedBy: "", evidenceRef: "DOC-1124", remarks: "" },
      ];

  const total = items.length;
  const done = items.filter((x) => ["received", "verified", "na"].includes(String(x.status).toLowerCase())).length;
  const mandatory = items.filter((x) => String(x.mandatory).toLowerCase() === "yes");
  const mandatoryTotal = mandatory.length;
  const mandatoryDone = mandatory.filter((x) => ["received", "verified"].includes(String(x.status).toLowerCase())).length;

  return (
    <PdfViewer title={`PreJoining_Execution_${exec.execCode}`} onClose={onClose}>
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none print:opacity-20 opacity-10 select-none">
        <img src={org.orgLogo} className="w-[60%] opacity-10" style={{ filter: "blur(1px)" }} />
      </div>

      <Card className="relative p-10 max-w-4xl mx-auto bg-white text-black shadow-lg print:shadow-none rounded-none">
        <header className="flex justify-between items-center border-b pb-5 relative z-10">
          <img src={org.orgLogo} className="h-20" />
          <div className="text-right">
            <div className="text-2xl font-bold">{org.orgName}</div>
            <div className="text-sm text-gray-600">{org.tagline}</div>
            <div className="mt-2 text-sm">{org.address}</div>
            <div className="text-sm">{org.contact}</div>
          </div>
        </header>

        <div className="text-center mt-8 mb-8">
          <h1 className="text-3xl font-bold tracking-wide">Pre-Joining Checklist (Execution)</h1>
          <p className="text-gray-600 text-sm mt-1">
            Exec Code: <span className="font-semibold">{exec.execCode}</span> • Status:{" "}
            <span className="font-semibold">{exec.status}</span>
          </p>
        </div>

        <Section title="1. Execution Details" />
        <Row label="Business Unit" value={exec.businessUnit} />
        <CompactRow leftLabel="Offer Code" leftValue={exec.offerCode} rightLabel="Joining Date" rightValue={exec.joiningDate} />
        <CompactRow leftLabel="Owner" leftValue={exec.owner} rightLabel="Progress" rightValue={`${done}/${total} • Mandatory ${mandatoryDone}/${mandatoryTotal}`} />

        <Section title="2. Candidate Details" />
        <Row label="Candidate" value={`${exec.candidateName} (${exec.candidateCode})`} />
        {exec.candidateEmail ? <Row label="Email" value={exec.candidateEmail} /> : null}

        <Section title="3. Template Mapping" />
        <Row label="Template" value={`${exec.templateCode} • ${exec.templateName}`} />

        {exec.notes ? (
          <>
            <Section title="4. Notes" />
            <div className="text-sm border p-3 bg-gray-50 mb-6">{exec.notes}</div>
          </>
        ) : null}

        <Section title={exec.notes ? "5. Checklist Items" : "4. Checklist Items"} />
        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[6%]">S.No</th>
              <th className="border p-2 text-left w-[32%]">Item</th>
              <th className="border p-2 text-left w-[12%]">Category</th>
              <th className="border p-2 text-left w-[10%]">Mandatory</th>
              <th className="border p-2 text-left w-[10%]">Due</th>
              <th className="border p-2 text-left w-[12%]">Status</th>
              <th className="border p-2 text-left w-[12%]">Received</th>
              <th className="border p-2 text-left">Evidence / Remarks</th>
            </tr>
          </thead>

          <tbody>
            {items.map((x) => (
              <tr key={x.sno}>
                <td className="border p-2">{x.sno}</td>
                <td className="border p-2">{x.item}</td>
                <td className="border p-2">{x.category}</td>
                <td className="border p-2">{String(x.mandatory).toLowerCase() === "yes" ? "Yes" : "No"}</td>
                <td className="border p-2">{Number.isFinite(x.dueDays) ? x.dueDays : ""}</td>
                <td className="border p-2">{x.status}</td>
                <td className="border p-2">{x.receivedOn || ""}</td>
                <td className="border p-2">
                  <div className="text-xs">
                    {x.evidenceRef ? <div>Evidence: {x.evidenceRef}</div> : null}
                    {x.verifiedBy ? <div>Verified By: {x.verifiedBy}</div> : null}
                    {x.remarks ? <div>Remarks: {x.remarks}</div> : null}
                  </div>
                </td>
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

/* ---------- SUB COMPONENTS ---------- */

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

(PreChecklistPDF as any).formMeta = {
  title: "Pre-Joining Execution PDF",
  subtitle: "Print or download candidate-wise checklist execution.",
};

export default PreChecklistPDF;
