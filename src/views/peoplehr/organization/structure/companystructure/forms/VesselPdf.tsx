"use client";

import PdfViewer from "@/compos/other/PdfViewer";
import { Card } from "@/components/ui/card";
import type { RowData } from "@/compos/DataTablePro/types";

export interface VesselPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

function val(v: any) {
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return String(v);
}

export default function VesselPdf({ row, onClose }: VesselPdfProps) {
  const v: any = row || {};

  // You can later replace these org values from tenant settings
  const org = {
    orgLogo: "/assets/icons/SaiDami.png",
    orgName: "SaiDam Technologies Pvt. Ltd.",
    tagline: "MVCP — Vessel Owner Portal",
    address: "Corporate Tower, 141, Agra, UP — 122003",
    contact: "info@SaiDam.com • www.SaiDam.com • +91 9876543210",
  };

  const vesselPhoto = v.photoUrl ? String(v.photoUrl) : "";

  const certs = [
    { label: "Class Certificate", exp: v.certClassExp, ref: v.certClassRef },
    { label: "Safety Construction", exp: v.certSafetyConstExp, ref: v.certSafetyConstRef },
    { label: "Safety Equipment", exp: v.certSafetyEquipExp, ref: v.certSafetyEquipRef },
    { label: "Safety Radio", exp: v.certSafetyRadioExp, ref: v.certSafetyRadioRef },
    { label: "Load Line", exp: v.certLoadLineExp, ref: v.certLoadLineRef },
    { label: "IOPP", exp: v.certIoppExp, ref: v.certIoppRef },
    { label: "ISM DOC/SMC", exp: v.certIsmExp, ref: v.certIsmRef },
    { label: "ISPS", exp: v.certIspsExp, ref: v.certIspsRef },
    { label: "MLC", exp: v.certMlcExp, ref: v.certMlcRef },
    { label: "Ballast Water", exp: v.certBwExp, ref: v.certBwRef },
    { label: "Anti-fouling (AFS)", exp: v.certAfsExp, ref: v.certAfsRef },
    { label: "P&I Entry", exp: v.certPiExp, ref: v.certPiRef },
  ];

  return (
    <PdfViewer title={`Vessel_Profile_${val(v.vesselCode)}`} onClose={onClose}>
      {/* watermark */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none print:opacity-20 opacity-10 select-none">
        <img
          src={org.orgLogo}
          className="w-[60%] opacity-10"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      <Card className="relative p-10 max-w-5xl mx-auto bg-white text-black shadow-lg print:shadow-none rounded-none">
        {/* HEADER */}
        <header className="flex justify-between items-start border-b pb-5 relative z-10 gap-6">
          <div className="flex items-start gap-4">
            <img src={org.orgLogo} className="h-16" />

            {vesselPhoto ? (
              <div className="h-16 w-24 border overflow-hidden">
                <img src={vesselPhoto} className="h-full w-full object-cover" />
              </div>
            ) : (
              <div className="h-16 w-24 border flex items-center justify-center text-xs text-gray-500">
                Vessel Photo
              </div>
            )}
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold">{org.orgName}</div>
            <div className="text-sm text-gray-600">{org.tagline}</div>
            <div className="mt-2 text-sm">{org.address}</div>
            <div className="text-sm">{org.contact}</div>
          </div>
        </header>

        {/* TITLE */}
        <div className="text-center mt-8 mb-8">
          <h1 className="text-3xl font-bold tracking-wide">Vessel Profile</h1>
          <p className="text-gray-600 text-sm mt-1">
            Tender-ready particulars • capabilities • compliance • availability
          </p>
        </div>

        {/* ========== 1 ========== */}
        <Section title="1. Vessel Identity & Linkage" />
        <Row label="Business Unit Code" value={val(v.unitCode)} />
        <Row label="Vessel Name" value={val(v.vesselName)} />
        <Row label="Vessel Code" value={val(v.vesselCode)} />
        <CompactRow
          leftLabel="Type"
          leftValue={val(v.vesselType)}
          rightLabel="DP Class"
          rightValue={val(v.dpClass)}
        />
        <Row label="Category" value={val(v.categories)} />
        <Row label="Status" value={val(v.status)} />

        {/* ========== 2 ========== */}
        <Section title="2. Registry & Class" />
        <CompactRow leftLabel="IMO" leftValue={val(v.imo)} rightLabel="MMSI" rightValue={val(v.mmsi)} />
        <CompactRow leftLabel="Call Sign" leftValue={val(v.callSign)} rightLabel="Flag" rightValue={val(v.flag)} />
        <Row label="Port of Registry" value={val(v.portOfRegistry)} />
        <CompactRow leftLabel="Year Built" leftValue={val(v.yearBuilt)} rightLabel="Builder / Yard" rightValue={val(v.builderYard)} />
        <CompactRow leftLabel="Class Society" leftValue={val(v.classSociety)} rightLabel="Notations" rightValue={val(v.classNotations)} />

        {/* ========== 3 ========== */}
        <Section title="3. Dimensions & Tonnage" />
        <table className="w-full border-collapse text-sm mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">GT</th>
              <th className="border p-2">NT</th>
              <th className="border p-2">DWT</th>
              <th className="border p-2">LOA (m)</th>
              <th className="border p-2">Beam (m)</th>
              <th className="border p-2">Draft (m)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border p-2 text-center">{val(v.gt)}</td>
              <td className="border p-2 text-center">{val(v.nt)}</td>
              <td className="border p-2 text-center">{val(v.dwt)}</td>
              <td className="border p-2 text-center">{val(v.loaM)}</td>
              <td className="border p-2 text-center">{val(v.beamM)}</td>
              <td className="border p-2 text-center">{val(v.draftM)}</td>
            </tr>
          </tbody>
        </table>

        {/* ========== 4 ========== */}
        <Section title="4. Performance & Consumption" />
        <table className="w-full border-collapse text-sm mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Speed Laden (kn)</th>
              <th className="border p-2">Speed Ballast (kn)</th>
              <th className="border p-2">Fuel Transit (t/day)</th>
              <th className="border p-2">Fuel DP (t/day)</th>
              <th className="border p-2">Fuel Standby (t/day)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border p-2 text-center">{val(v.speedLadenKn)}</td>
              <td className="border p-2 text-center">{val(v.speedBallastKn)}</td>
              <td className="border p-2 text-center">{val(v.fuelTransitTpd)}</td>
              <td className="border p-2 text-center">{val(v.fuelDpTpd)}</td>
              <td className="border p-2 text-center">{val(v.fuelStandbyTpd)}</td>
            </tr>
          </tbody>
        </table>

        {/* ========== 5 ========== */}
        <Section title="5. Capabilities (Tender Matching)" />
        <table className="w-full border-collapse text-sm mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Deck Area (sqm)</th>
              <th className="border p-2">Deck Strength (t/sqm)</th>
              <th className="border p-2">Dry Bulk (count)</th>
              <th className="border p-2">Dry Bulk (m³)</th>
              <th className="border p-2">Crane SWL (t)</th>
              <th className="border p-2">BP Static (t)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border p-2 text-center">{val(v.deckAreaSqm)}</td>
              <td className="border p-2 text-center">{val(v.deckStrengthTpsqm)}</td>
              <td className="border p-2 text-center">{val(v.dryBulkCount)}</td>
              <td className="border p-2 text-center">{val(v.dryBulkM3)}</td>
              <td className="border p-2 text-center">{val(v.craneSwlT)}</td>
              <td className="border p-2 text-center">{val(v.bollardPullStaticT)}</td>
            </tr>
          </tbody>
        </table>

        <CompactRow leftLabel="Accommodation (PAX)" leftValue={val(v.accommodationPax)} rightLabel="Helideck" rightValue={val(v.helideckCap)} />
        <Row label="Towing Winch Specs" value={val(v.towingWinchSpecs)} />
        <CompactRow leftLabel="Anchor Handling" leftValue={val(v.anchorHandling)} rightLabel="FiFi Class" rightValue={val(v.fifiClass)} />

        {/* ========== 6 ========== */}
        <Section title="6. Safety & Environmental" />
        <table className="w-full border-collapse text-sm mb-6">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">SOLAS</th>
              <th className="border p-2">MARPOL</th>
              <th className="border p-2">BWMS</th>
              <th className="border p-2">SOx/NOx</th>
              <th className="border p-2">CII Rating</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border p-2 text-center">{val(v.solas)}</td>
              <td className="border p-2 text-center">{val(v.marpol)}</td>
              <td className="border p-2 text-center">{val(v.bwms)}</td>
              <td className="border p-2 text-center">{val(v.soxNox)}</td>
              <td className="border p-2 text-center">{val(v.ciiRating)}</td>
            </tr>
          </tbody>
        </table>

        {/* ========== 7 ========== */}
        <Section title="7. Certificates (Expiry + Reference)" />
        <table className="w-full border-collapse text-sm mb-10">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left w-[42%]">Certificate</th>
              <th className="border p-2 text-left w-[18%]">Expiry</th>
              <th className="border p-2 text-left">Ref / Token</th>
            </tr>
          </thead>
          <tbody>
            {certs.map((c, i) => (
              <tr key={i}>
                <td className="border p-2">{c.label}</td>
                <td className="border p-2">{val(c.exp)}</td>
                <td className="border p-2">{val(c.ref)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ========== 8 ========== */}
        <Section title="8. Availability & Deployment" />
        <CompactRow leftLabel="Earliest Available" leftValue={val(v.earliestAvailable)} rightLabel="Firm/Tentative" rightValue={val(v.availability)} />
        <CompactRow leftLabel="Current Location" leftValue={val(v.currentLocation)} rightLabel="Mobilization Time" rightValue={val(v.mobilizationTime)} />
        <CompactRow leftLabel="Mobilization Port" leftValue={val(v.mobilizationPort)} rightLabel="Demobilization Port" rightValue={val(v.demobilizationPort)} />
        <Row label="Remarks" value={val(v.remarks)} />

        {/* ===== SIGNATURE + STAMP AREA ===== */}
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
          Internal Document • Generated by MVCP — Fleet Management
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

(VesselPdf as any).formMeta = {
  title: "Vessel PDF",
  subtitle: "Print or download vessel profile.",
};
