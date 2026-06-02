// peoplehr/recruitment/recruitment/offermanagement/OfferPDF.tsx
"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

/* ---------------- TYPES ---------------- */

type OrgInfo = {
  orgLogo: string;
  orgName: string;
  tagline: string;
  address: string;
  contact: string;
};

type CandidateInfo = {
  name: string;
  code: string;
  email: string;
  phone: string;
  address: string;
};

type RoleInfo = {
  title: string;
  department: string;
  location: string;
  reportingTo: string;
  employmentType: string;
  grade: string;
};

type RequisitionInfo = {
  reqCode: string;
  hiringManager: string;
  recruiter: string;
};

type BreakupRow = {
  sno: number;
  component: string;
  monthly: number;
  yearly: number;
  remarks: string;
};

type CompensationInfo = {
  currency: string;
  ctc: string;
  breakup: BreakupRow[];
};

type JoiningInfo = {
  joiningDate: string;
  probation: string;
  notice: string;
  workHours: string;
  shiftPolicy: string;
  weeklyOff: string;
};

type TermsInfo = {
  validUpto: string;
  confidentiality: boolean;
  backgroundCheck: boolean;
  documentsRequired: string;
};

type AcceptanceInfo = {
  offerState: string;
  acceptanceState: string;
  acceptedOn: string;
};

type ApprovalRow = {
  sno: number;
  role: string;
  name: string;
  status: string;
  date: string;
  remarks: string;
};

type OfferData = {
  offerCode: string;
  offerDate: string;
  businessUnit: string;
  candidate: CandidateInfo;
  role: RoleInfo;
  requisition: RequisitionInfo;
  compensation: CompensationInfo;
  joining: JoiningInfo;
  terms: TermsInfo;
  acceptance: AcceptanceInfo;
  approvals: ApprovalRow[];
  notes: string;
};

/* ---------------- PROPS ---------------- */

export interface OfferPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function OfferPDF({ row, onClose }: OfferPdfProps) {
  const r = (row ?? {}) as Record<string, unknown>;

  const org: OrgInfo = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",
  };

  const offerDate = String((r.sentOn as string) || new Date().toISOString().slice(0, 10));

  const breakup: BreakupRow[] = Array.isArray((r as any)?.breakup)
    ? ((r as any).breakup as any[]).map((x: any, i: number) => ({
        sno: Number(x?.sno ?? i + 1),
        component: String(x?.component || ""),
        monthly: Number(x?.monthly ?? 0),
        yearly: Number(x?.yearly ?? 0),
        remarks: String(x?.remarks || ""),
      }))
    : [
        { sno: 1, component: "Basic", monthly: 50000, yearly: 600000, remarks: "" },
        { sno: 2, component: "HRA", monthly: 20000, yearly: 240000, remarks: "" },
        { sno: 3, component: "Special Allowance", monthly: 10000, yearly: 120000, remarks: "" },
      ];

  const approvals: ApprovalRow[] = Array.isArray((r as any)?.approvals)
    ? ((r as any).approvals as any[]).map((a: any, i: number) => ({
        sno: i + 1,
        role: String(a?.role || "Approver"),
        name: String(a?.name || "—"),
        status: String(a?.status || "Pending"),
        date: String(a?.date || ""),
        remarks: String(a?.remarks || ""),
      }))
    : [
        { sno: 1, role: "Recruiter", name: "HR Executive", status: "Approved", date: offerDate, remarks: "" },
        {
          sno: 2,
          role: "HR Head",
          name: String((r.approver as any) || "HR Head"),
          status: "Pending",
          date: "",
          remarks: "",
        },
      ];

  const offer: OfferData = {
    offerCode: String((r.offerCode as any) || "OFF-XXXX"),
    offerDate,
    businessUnit: String((r.businessUnit as any) || "Corporate"),

    candidate: {
      name: String((r.candidateName as any) || "Candidate Name"),
      code: String((r.candidateCode as any) || "CAND-XXXX"),
      email: String((r.candidateEmail as any) || "candidate@email.com"),
      phone: String((r.candidatePhone as any) || "+91-XXXXXXXXXX"),
      address: String((r.candidateAddress as any) || "Candidate Address"),
    },

    role: {
      title: String((r.role as any) || "Role / Designation"),
      department: String((r.department as any) || "Department"),
      location: String((r.location as any) || "Location"),
      reportingTo: String((r.reportingTo as any) || "Reporting Manager"),
      employmentType: String((r.employmentType as any) || "Full Time"),
      grade: String((r.grade as any) || "G1"),
    },

    requisition: {
      reqCode: String((r.reqCode as any) || "JR-XXXX"),
      hiringManager: String((r.hiringManager as any) || "Hiring Manager"),
      recruiter: String((r.recruiter as any) || "Recruiter"),
    },

    compensation: {
      currency: String((r.currency as any) || "INR"),
      ctc: String((r.ctc as any) || "—"),
      breakup,
    },

    joining: {
      joiningDate: String((r.joiningDate as any) || "YYYY-MM-DD"),
      probation: String((r.probation as any) || "6 months"),
      notice: String((r.noticePeriod as any) || "30 days"),
      workHours: String((r.workHours as any) || "9 hours/day"),
      shiftPolicy: String((r.shiftPolicy as any) || "General"),
      weeklyOff: String((r.weeklyOff as any) || "Sat/Sun"),
    },

    terms: {
      validUpto: String((r.validUpto as any) || ""),
      confidentiality: true,
      backgroundCheck: true,
      documentsRequired:
        String((r.documentsRequired as any) || "") ||
        "Aadhaar, PAN, address proof, relieving letters (if applicable), education certificates, 2 passport photos.",
    },

    acceptance: {
      offerState: String((r.offerState as any) || "Draft"),
      acceptanceState: String((r.acceptanceState as any) || "Pending"),
      acceptedOn: String((r.acceptedOn as any) || ""),
    },

    approvals,
    notes: String((r.notes as any) || ""),
  };

  const totals = offer.compensation.breakup.reduce(
    (acc: { monthly: number; yearly: number }, rr: BreakupRow) => {
      acc.monthly += Number(rr.monthly || 0);
      acc.yearly += Number(rr.yearly || 0);
      return acc;
    },
    { monthly: 0, yearly: 0 }
  );

  return (
    <PdfViewer title={`Offer_Letter_${offer.offerCode}`} onClose={onClose}>
      {/* WATERMARK */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none print:opacity-20 opacity-10 select-none">
        <img
          src={org.orgLogo}
          className="w-[60%] opacity-10"
          style={{ filter: "blur(1px)" }}
          alt="watermark"
        />
      </div>

      <Card className="relative p-10 max-w-4xl mx-auto bg-white text-black shadow-lg print:shadow-none rounded-none">
        {/* HEADER */}
        <header className="flex justify-between items-center border-b pb-5 relative z-10">
          <img src={org.orgLogo} className="h-20" alt="logo" />
          <div className="text-right">
            <div className="text-2xl font-bold">{org.orgName}</div>
            <div className="text-sm text-gray-600">{org.tagline}</div>
            <div className="mt-2 text-sm">{org.address}</div>
            <div className="text-sm">{org.contact}</div>
          </div>
        </header>

        {/* TITLE */}
        <div className="text-center mt-8 mb-8">
          <h1 className="text-3xl font-bold tracking-wide">Offer Letter</h1>
          <p className="text-gray-600 text-sm mt-1">
            Offer Code: <span className="font-semibold">{offer.offerCode}</span> • Date:{" "}
            <span className="font-semibold">{offer.offerDate}</span>
          </p>
        </div>

        {/* SECTION 1 */}
        <Section title="1. Offer Summary" />
        <CompactRow
          leftLabel="Business Unit"
          leftValue={offer.businessUnit}
          rightLabel="Offer Status"
          rightValue={`${offer.acceptance.offerState} / ${offer.acceptance.acceptanceState}`}
        />
        <CompactRow
          leftLabel="Requisition Code"
          leftValue={offer.requisition.reqCode}
          rightLabel="Employment Type"
          rightValue={offer.role.employmentType}
        />

        {/* SECTION 2 */}
        <Section title="2. Candidate Details" />
        <Row label="Candidate Name" value={`${offer.candidate.name} (${offer.candidate.code})`} />
        <CompactRow
          leftLabel="Email"
          leftValue={offer.candidate.email}
          rightLabel="Phone"
          rightValue={offer.candidate.phone}
        />
        <Row label="Address" value={offer.candidate.address} />

        {/* SECTION 3 */}
        <Section title="3. Role & Reporting" />
        <Row label="Designation / Role" value={offer.role.title} />
        <CompactRow leftLabel="Department" leftValue={offer.role.department} rightLabel="Grade" rightValue={offer.role.grade} />
        <CompactRow
          leftLabel="Work Location"
          leftValue={offer.role.location}
          rightLabel="Reporting To"
          rightValue={offer.role.reportingTo}
        />
        <CompactRow
          leftLabel="Hiring Manager"
          leftValue={offer.requisition.hiringManager}
          rightLabel="Recruiter"
          rightValue={offer.requisition.recruiter}
        />

        {/* SECTION 4 */}
        <Section title="4. Compensation (CTC & Breakup)" />
        <Row label="Currency" value={offer.compensation.currency} />
        <Row label="Target CTC" value={offer.compensation.ctc || "—"} />

        <table className="w-full border-collapse text-sm mb-4">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[38%]">Component</th>
              <th className="border p-2 text-right w-[18%]">Monthly</th>
              <th className="border p-2 text-right w-[18%]">Yearly</th>
              <th className="border p-2 text-left">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {offer.compensation.breakup.map((b: BreakupRow) => (
              <tr key={b.sno}>
                <td className="border p-2">{b.sno}</td>
                <td className="border p-2">{b.component}</td>
                <td className="border p-2 text-right">{fmtMoney(b.monthly)}</td>
                <td className="border p-2 text-right">{fmtMoney(b.yearly)}</td>
                <td className="border p-2">{b.remarks || ""}</td>
              </tr>
            ))}
            <tr className="bg-gray-50">
              <td className="border p-2 font-semibold" colSpan={2}>
                Total
              </td>
              <td className="border p-2 text-right font-semibold">{fmtMoney(totals.monthly)}</td>
              <td className="border p-2 text-right font-semibold">{fmtMoney(totals.yearly)}</td>
              <td className="border p-2" />
            </tr>
          </tbody>
        </table>

        {/* SECTION 5 */}
        <Section title="5. Joining & Work Conditions" />
        <CompactRow
          leftLabel="Joining Date"
          leftValue={offer.joining.joiningDate}
          rightLabel="Probation"
          rightValue={offer.joining.probation}
        />
        <CompactRow
          leftLabel="Notice Period"
          leftValue={offer.joining.notice}
          rightLabel="Work Hours"
          rightValue={offer.joining.workHours}
        />
        <CompactRow
          leftLabel="Shift Policy"
          leftValue={offer.joining.shiftPolicy}
          rightLabel="Weekly Off"
          rightValue={offer.joining.weeklyOff}
        />

        {/* SECTION 6 */}
        <Section title="6. Terms & Compliance" />
        {offer.terms.validUpto ? <Row label="Offer Valid Upto" value={offer.terms.validUpto} /> : null}

        <ul className="ml-6 list-disc text-sm leading-6 mb-4">
          {offer.terms.confidentiality ? <li>Confidentiality and IP protection policies apply to all employees.</li> : null}
          {offer.terms.backgroundCheck ? <li>Employment is subject to background verification and reference checks.</li> : null}
          <li>
            You must submit the required documents at the time of joining:{" "}
            <span className="font-semibold">{offer.terms.documentsRequired}</span>
          </li>
          <li>Any false information or document mismatch may lead to withdrawal/termination as per policy.</li>
        </ul>

        {/* SECTION 7 */}
        <Section title="7. Approvals (Internal)" />
        <table className="w-full border-collapse text-sm mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[8%]">S.No</th>
              <th className="border p-2 text-left w-[22%]">Role</th>
              <th className="border p-2 text-left">Name</th>
              <th className="border p-2 text-left w-[14%]">Status</th>
              <th className="border p-2 text-left w-[16%]">Date</th>
              <th className="border p-2 text-left w-[26%]">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {offer.approvals.map((a: ApprovalRow) => (
              <tr key={a.sno}>
                <td className="border p-2">{a.sno}</td>
                <td className="border p-2">{a.role}</td>
                <td className="border p-2">{a.name}</td>
                <td className="border p-2">{a.status}</td>
                <td className="border p-2">{a.date || ""}</td>
                <td className="border p-2">{a.remarks || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* SECTION 8 */}
        <Section title="8. Acceptance & Signature" />

        <table className="w-full border-collapse text-sm mb-6">
          <tbody>
            <tr>
              <td className="border p-2 w-[32%] font-semibold bg-gray-50">Acceptance Status</td>
              <td className="border p-2">
                {offer.acceptance.acceptanceState}
                {offer.acceptance.acceptedOn ? ` (On: ${offer.acceptance.acceptedOn})` : ""}
              </td>
            </tr>
            <tr>
              <td className="border p-2 w-[32%] font-semibold bg-gray-50">Offer State</td>
              <td className="border p-2">{offer.acceptance.offerState}</td>
            </tr>
          </tbody>
        </table>

        {/* SIGNATURE + STAMP */}
        <div className="flex justify-between mt-8 relative z-10">
          <div className="w-[45%] h-28 border p-3 flex items-center justify-center text-xs text-gray-600">
            Company Stamp
          </div>

          <div className="w-[45%] h-28 border p-3 flex flex-col justify-end text-xs">
            <div className="mb-2 border-b w-full"></div>
            <div className="text-center">Authorised Signature</div>
          </div>
        </div>

        {/* CANDIDATE SIGN */}
        <div className="flex justify-between mt-6">
          <div className="w-[45%] h-28 border p-3 flex flex-col justify-end text-xs">
            <div className="mb-2 border-b w-full"></div>
            <div className="text-center">Candidate Signature</div>
          </div>

          <div className="w-[45%] h-28 border p-3 flex flex-col justify-end text-xs">
            <div className="mb-2 border-b w-full"></div>
            <div className="text-center">Date</div>
          </div>
        </div>

        {/* NOTES */}
        {offer.notes ? (
          <>
            <Section title="9. Internal Notes (Audit)" />
            <div className="text-sm border p-3 bg-gray-50">{offer.notes}</div>
          </>
        ) : null}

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

function Row({ label, value }: { label: string; value: React.ReactNode }) {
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
  leftValue: React.ReactNode;
  rightLabel: string;
  rightValue: React.ReactNode;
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

function fmtMoney(n: number) {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("en-IN");
}

(OfferPDF as any).formMeta = {
  title: "Offer PDF",
  subtitle: "Print or download offer letter + compensation breakup.",
};

export default OfferPDF;
