// peoplehr/employees/assets/assetallotment/forms/AssetAllotmentAckPdf.tsx
"use client";

import React from "react";

export default function AssetAllotmentAckPdf({
  header,
  assets,
}: {
  header: {
    allotmentNo: string;
    issueDate: string;
    dueDate: string;
    status: string;
    approvedBy: string;
    issuedBy: string;

    employeeCode: string;
    employeeName: string;
    businessUnit: string;
    department: string;
    location: string;
  };
  assets: Array<any>;
}) {
  return (
    <div className="p-10 text-black">
      {/* HEADER */}
      <div className="flex items-start justify-between border-b pb-4">
        <div>
          <div className="text-2xl font-bold">Asset Handover / Takeover</div>
          <div className="text-sm text-gray-600">Acknowledgement Form</div>
        </div>

        <div className="text-right text-sm">
          <div>
            Allotment No: <span className="font-semibold">{header.allotmentNo}</span>
          </div>
          <div>Issue Date: <span className="font-semibold">{header.issueDate}</span></div>
          {header.dueDate ? <div>Expected Return: <span className="font-semibold">{header.dueDate}</span></div> : null}
        </div>
      </div>

      {/* EMPLOYEE */}
      <div className="mt-6">
        <div className="text-base font-semibold mb-2">Employee Details</div>
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr>
              <td className="border p-2 w-[22%] bg-gray-50 font-semibold">Employee</td>
              <td className="border p-2">{header.employeeName} ({header.employeeCode})</td>
              <td className="border p-2 w-[22%] bg-gray-50 font-semibold">Location</td>
              <td className="border p-2">{header.location}</td>
            </tr>
            <tr>
              <td className="border p-2 bg-gray-50 font-semibold">BU / Dept</td>
              <td className="border p-2">{header.businessUnit} / {header.department}</td>
              <td className="border p-2 bg-gray-50 font-semibold">Issued By</td>
              <td className="border p-2">{header.issuedBy}</td>
            </tr>
            <tr>
              <td className="border p-2 bg-gray-50 font-semibold">Approved By</td>
              <td className="border p-2">{header.approvedBy}</td>
              <td className="border p-2 bg-gray-50 font-semibold">Status</td>
              <td className="border p-2">{String(header.status || "").toUpperCase()}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ASSETS */}
      <div className="mt-6">
        <div className="text-base font-semibold mb-2">Assets</div>

        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[7%]">S.No</th>
              <th className="border p-2 text-left w-[16%]">Asset Tag</th>
              <th className="border p-2 text-left">Asset Name</th>
              <th className="border p-2 text-left w-[12%]">Category</th>
              <th className="border p-2 text-left w-[14%]">Serial</th>
              <th className="border p-2 text-left w-[12%]">Condition</th>
            </tr>
          </thead>

          <tbody>
            {assets.map((a: any) => (
              <tr key={a.sno}>
                <td className="border p-2">{a.sno}</td>
                <td className="border p-2">{a.assetTag}</td>
                <td className="border p-2">{a.assetName}</td>
                <td className="border p-2">{a.category}</td>
                <td className="border p-2">{a.serialNo}</td>
                <td className="border p-2">{a.conditionOnIssue}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 text-xs text-gray-600">
          I acknowledge receipt/return of the above assets and accept responsibility as per company policy.
        </div>
      </div>

      {/* SIGNATURES */}
      <div className="mt-10 grid grid-cols-2 gap-8">
        <div className="border p-4 h-28 flex flex-col justify-end">
          <div className="border-b mb-2"></div>
          <div className="text-xs text-center">Employee Signature (Ink)</div>
        </div>

        <div className="border p-4 h-28 flex flex-col justify-end">
          <div className="border-b mb-2"></div>
          <div className="text-xs text-center">Issuer Signature (Ink)</div>
        </div>
      </div>

      <div className="mt-6 text-xs text-gray-500 border-t pt-3">
        Internal Document • Print, sign, scan & upload • Update Folio No in system
      </div>
    </div>
  );
}
