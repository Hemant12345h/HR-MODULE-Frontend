// hrm-frontend\src\views\org\companystructure\forms\UnitsPdf.tsx

"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface UnitsPdfProps {
  row?: RowData | null;
  onClose?: () => void; 
}


function UnitsPdf({ row, onClose }: UnitsPdfProps) {
  
  const data = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "Driving Innovation Across Enterprise Ecosystems",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",

    businessUnit: {
      name: "India Operations",
      code: "IND-OPS",
      category: "IT & Digital Transformation",
      established: "2019",
      reportingTo: "Global Operations Division",
      head: "Amit Sharma, Director - Operations",
    },

    location: {
      office: "Cyber City, Tower B",
      city: "Agra",
      state: "UP",
      country: "India",
    },

    functions: [
      "Human Resource Management",
      "Payroll & Compliance",
      "Technical Development",
      "Client Success & Delivery",
      "Quality & Audit",
    ],

    keyMetrics: {
      employees: 120,
      departments: 6,
      activeProjects: 14,
      clientsServed: 22,
    },

    leadership: [
      { role: "Operations Head", name: "Amit Sharma" },
      { role: "HR Manager", name: "Nikita Verma" },
      { role: "Tech Lead", name: "Rohit Verma" },
      { role: "QA Lead", name: "Priya Sharma" },
    ],
  };

  return (
    <PdfViewer title="Business_Unit_Profile" onClose = {onClose}>

      <div className="fixed inset-0 flex items-center justify-center pointer-events-none print:opacity-20 opacity-10 select-none">
        <img
          src={data.orgLogo}
          className="w-[60%] opacity-10"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      <Card className="relative p-10 max-w-4xl mx-auto bg-white text-black shadow-lg print:shadow-none">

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
          <h1 className="text-3xl font-bold tracking-wide">Business Unit Profile</h1>
          <p className="text-gray-600 text-sm mt-1">
            Internal Organisation Structure & Operational Overview
          </p>
        </div>

        {/* ========== SECTION 1 ========== */}
        <Section title="1. Core Business Unit Information" />

        <Row label="Business Unit Name" value={data.businessUnit.name} />
        <Row label="Unit Code" value={data.businessUnit.code} />
        <Row label="Category" value={data.businessUnit.category} />
        <Row label="Reporting To" value={data.businessUnit.reportingTo} />
        <Row label="Unit Head" value={data.businessUnit.head} />

        {/* ========== SECTION 2 (COMPACT) ========== */}
        <Section title="2. Geographic & Office Location" />

        <CompactRow
          leftLabel="Office"
          leftValue={data.location.office}
          rightLabel="City"
          rightValue={data.location.city}
        />

        <CompactRow
          leftLabel="State"
          leftValue={data.location.state}
          rightLabel="Country"
          rightValue={data.location.country}
        />

        {/* ========== SECTION 3 ========== */}
        <Section title="3. Key Functional Areas" />

        <ul className="ml-6 list-disc text-sm leading-6 mb-6">
          {data.functions.map((fn, i) => (
            <li key={i}>{fn}</li>
          ))}
        </ul>

        {/* ========== SECTION 4 ========== */}
        <Section title="4. Leadership Team (Summary)" />

        <table className="w-full border-collapse text-sm mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[40%]">Role</th>
              <th className="border p-2 text-left">Name</th>
            </tr>
          </thead>

          <tbody>
            {data.leadership.map((l, i) => (
              <tr key={i}>
                <td className="border p-2">{l.role}</td>
                <td className="border p-2">{l.name}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ========== SECTION 5 — TABLE VIEW ========== */}
        <Section title="5. Key Metrics Overview" />

        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Employees</th>
              <th className="border p-2">Departments</th>
              <th className="border p-2">Active Projects</th>
              <th className="border p-2">Clients Served</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="border p-2 text-center">{data.keyMetrics.employees}</td>
              <td className="border p-2 text-center">{data.keyMetrics.departments}</td>
              <td className="border p-2 text-center">{data.keyMetrics.activeProjects}</td>
              <td className="border p-2 text-center">{data.keyMetrics.clientsServed}</td>
            </tr>
          </tbody>
        </table>

        {/* ===== SIGNATURE + STAMP AREA ===== */}
        <div className="flex justify-between mt-10 relative z-10">

          {/* STAMP */}
          <div className="w-[45%] h-28 border p-3 flex items-center justify-center text-xs text-gray-600">
            Company Stamp
          </div>

          {/* SIGNATURE */}
          <div className="w-[45%] h-28 border p-3 flex flex-col justify-end text-xs">
            <div className="mb-2 border-b w-full"></div>
            <div className="text-center">Authorised Signature</div>
          </div>

        </div>

        {/* FOOTER */}
        <footer className="mt-10 text-center text-xs text-gray-500 border-t pt-4">
          Internal Document • Generated by SaiDam HRM Suite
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

function Row({ label, value }: any) {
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

function CompactRow({ leftLabel, leftValue, rightLabel, rightValue }: any) {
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


UnitsPdf.formMeta = {
  title: "Business Unit PDF",
  subtitle: "Print or download business unit profile.",
};

export default UnitsPdf;