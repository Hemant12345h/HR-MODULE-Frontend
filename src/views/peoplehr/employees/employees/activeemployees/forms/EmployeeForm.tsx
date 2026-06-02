// peoplehr/employees/employees/activeemployees/forms/EmployeeForm.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

import SmartAccordion from "@/compos/other/SmartAccordion";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AddRowTablePro from "@/compos/AddRowTablePro/AddRowTablePro";
import type { AddRowColumn, AddRowRecord } from "@/compos/AddRowTablePro/types";

import { FileUp, Trash2, Plus, ShieldCheck } from "lucide-react";

export const formMeta = {
  title: "Employee Joining",
  subtitle: "Complete onboarding master capture: personal, org, payroll, statutory, emergency, and documents.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

type DocStatus = "PENDING" | "SUBMITTED" | "VERIFIED" | "REJECTED";

type DocRow = {
  _id: string;
  docType: string;
  docNo: string;
  mandatory: "yes" | "no";
  status: DocStatus;
  file?: File | null;
  fileName: string;
  remarks: string;
};

const DOC_TYPES = [
  "Photo",
  "Aadhaar",
  "PAN",
  "Passport",
  "Offer Letter",
  "Appointment Letter",
  "NDA / Policy Acknowledgement",
  "Education Certificate",
  "Experience Letter",
  "Bank Proof (Cancelled Cheque)",
  "Address Proof",
  "Medical Fitness",
  "Background Verification",
  "Other",
];

export default function EmployeeForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  // Add-row tables
  const [emergency, setEmergency] = useState<AddRowRecord[]>([]);
  const [dependents, setDependents] = useState<AddRowRecord[]>([]);
  const [education, setEducation] = useState<AddRowRecord[]>([]);
  const [experience, setExperience] = useState<AddRowRecord[]>([]);

  // Custom documents
  const [docs, setDocs] = useState<DocRow[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;
    if (action === "new") onTitleChange("New Employee Joining", "Capture complete employee joining details.");
    else if (action === "edit") onTitleChange("Edit Employee Joining", "Update employee master (audit recommended).");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  /* ---------------------------
      INIT (new/edit)
  ---------------------------- */
  useEffect(() => {
    const initial: Record<string, FieldValue> = {
      // Employment status
      status: (row?.status as FieldValue) ?? "active",
      employmentType: (row?.employmentType as FieldValue) ?? "Permanent",
      employeeCategory: (row?.employeeCategory as FieldValue) ?? "Staff", // Staff / Workmen

      // Identity
      empCode: (row?.empCode as FieldValue) ?? "",
      fullName: (row?.fullName as FieldValue) ?? "",
      preferredName: (row?.preferredName as FieldValue) ?? "",
      gender: (row?.gender as FieldValue) ?? "Male",
      dob: (row?.dob as FieldValue) ?? "1998-01-01",
      maritalStatus: (row?.maritalStatus as FieldValue) ?? "Single",
      bloodGroup: (row?.bloodGroup as FieldValue) ?? "NA",

      // Contact
      personalEmail: (row?.personalEmail as FieldValue) ?? "",
      workEmail: (row?.workEmail as FieldValue) ?? (row?.email as FieldValue) ?? "",
      mobile: (row?.mobile as FieldValue) ?? "",
      altMobile: (row?.altMobile as FieldValue) ?? "",

      // Joining
      joinDate: (row?.joinDate as FieldValue) ?? "2025-01-01",
      probationDays: (row?.probationDays as FieldValue) ?? 90,
      noticePeriodDays: (row?.noticePeriodDays as FieldValue) ?? 30,

      // Org
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",
      location: (row?.location as FieldValue) ?? "Ahmedabad",
      department: (row?.department as FieldValue) ?? "PeopleOps",
      subDepartment: (row?.subDepartment as FieldValue) ?? "",
      designation: (row?.designation as FieldValue) ?? "",
      grade: (row?.grade as FieldValue) ?? "G3",
      band: (row?.band as FieldValue) ?? "",
      manager: (row?.manager as FieldValue) ?? "",
      costCenter: (row?.costCenter as FieldValue) ?? "CC-1001",

      // Payroll
      payrollGroup: (row?.payrollGroup as FieldValue) ?? "Monthly",
      payCycle: (row?.payCycle as FieldValue) ?? "Monthly",
      ctcAnnual: (row?.ctcAnnual as FieldValue) ?? "",
      salaryStructure: (row?.salaryStructure as FieldValue) ?? "Standard",
      taxRegime: (row?.taxRegime as FieldValue) ?? "New",

      // Bank
      bankName: (row?.bankName as FieldValue) ?? "",
      bankAccNo: (row?.bankAccNo as FieldValue) ?? "",
      bankIfsc: (row?.bankIfsc as FieldValue) ?? "",
      bankBranch: (row?.bankBranch as FieldValue) ?? "",
      bankAccType: (row?.bankAccType as FieldValue) ?? "Savings",

      // Statutory (India)
      aadhaar: (row?.aadhaar as FieldValue) ?? "",
      pan: (row?.pan as FieldValue) ?? "",
      uan: (row?.uan as FieldValue) ?? "",
      pfNo: (row?.pfNo as FieldValue) ?? "",
      esicNo: (row?.esicNo as FieldValue) ?? "",

      // Address
      currentAddress: (row?.currentAddress as FieldValue) ?? "",
      permanentSameAsCurrent: (row?.permanentSameAsCurrent as FieldValue) ?? "yes",
      permanentAddress: (row?.permanentAddress as FieldValue) ?? "",

      // Notes
      remarks: (row?.remarks as FieldValue) ?? "",
    };

    setForm(initial);

    // Emergency
    const em = (row as any)?.emergencyContacts as any[] | undefined;
    setEmergency(
      Array.isArray(em) && em.length
        ? em.map((x, i) => ({ _id: x?._id || `${uid()}_${i}`, name: x?.name || "", relation: x?.relation || "Father", phone: x?.phone || "", altPhone: x?.altPhone || "", primary: x?.primary ?? "yes", address: x?.address || "" }))
        : [
            { _id: uid(), name: "", relation: "Father", phone: "", altPhone: "", primary: "yes", address: "" },
          ]
    );

    // Dependents
    const dep = (row as any)?.dependents as any[] | undefined;
    setDependents(
      Array.isArray(dep) && dep.length
        ? dep.map((x, i) => ({ _id: x?._id || `${uid()}_${i}`, name: x?.name || "", relation: x?.relation || "Spouse", dob: x?.dob || "", nominee: x?.nominee ?? "no", share: x?.share ?? 0 }))
        : []
    );

    // Education
    const edu = (row as any)?.education as any[] | undefined;
    setEducation(
      Array.isArray(edu) && edu.length
        ? edu.map((x, i) => ({ _id: x?._id || `${uid()}_${i}`, qualification: x?.qualification || "", institute: x?.institute || "", year: x?.year || "", score: x?.score || "" }))
        : []
    );

    // Experience
    const exp = (row as any)?.experience as any[] | undefined;
    setExperience(
      Array.isArray(exp) && exp.length
        ? exp.map((x, i) => ({ _id: x?._id || `${uid()}_${i}`, company: x?.company || "", role: x?.role || "", from: x?.from || "", to: x?.to || "", lastCtc: x?.lastCtc || "" }))
        : []
    );

    // Docs
    const d = (row as any)?.documents as any[] | undefined;
    setDocs(
      Array.isArray(d) && d.length
        ? d.map((x, i) => ({
            _id: x?._id || `${uid()}_${i}`,
            docType: String(x?.docType || "Other"),
            docNo: String(x?.docNo || ""),
            mandatory: (String(x?.mandatory || "no") as any) === "yes" ? "yes" : "no",
            status: (String(x?.status || "PENDING") as DocStatus) || "PENDING",
            file: null,
            fileName: String(x?.fileName || ""),
            remarks: String(x?.remarks || ""),
          }))
        : defaultDocs()
    );
  }, [row]);

  function defaultDocs(): DocRow[] {
    const base: Array<Pick<DocRow, "docType" | "mandatory">> = [
      { docType: "Photo", mandatory: "yes" },
      { docType: "Aadhaar", mandatory: "yes" },
      { docType: "PAN", mandatory: "yes" },
      { docType: "Offer Letter", mandatory: "yes" },
      { docType: "NDA / Policy Acknowledgement", mandatory: "yes" },
      { docType: "Bank Proof (Cancelled Cheque)", mandatory: "yes" },
      { docType: "Education Certificate", mandatory: "no" },
      { docType: "Experience Letter", mandatory: "no" },
    ];

    return base.map((x) => ({
      _id: uid(),
      docType: x.docType,
      docNo: "",
      mandatory: x.mandatory,
      status: "PENDING",
      file: null,
      fileName: "",
      remarks: "",
    }));
  }

  /* ---------------------------
      FIELDS (smart + complete)
  ---------------------------- */
  const personalFields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Identity", name: "p_h1", col: 12 },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 2,
        value: form.status ?? "active",
        options: [
          { label: "Active", value: "active" },
          { label: "Probation", value: "probation" },
          { label: "Notice", value: "notice" },
          { label: "Inactive", value: "inactive" },
        ],
      },
      {
        name: "employmentType",
        label: "Employment Type",
        type: "select",
        col: 3,
        value: form.employmentType ?? "Permanent",
        options: [
          { label: "Permanent", value: "Permanent" },
          { label: "Contract", value: "Contract" },
          { label: "Intern", value: "Intern" },
        ],
      },
      {
        name: "employeeCategory",
        label: "Category",
        type: "select",
        col: 3,
        value: form.employeeCategory ?? "Staff",
        options: [
          { label: "Staff", value: "Staff" },
          { label: "Workmen", value: "Workmen" },
          { label: "Consultant", value: "Consultant" },
        ],
      },
      {
        name: "empCode",
        label: "Employee Code",
        type: "text",
        col: 4,
        value: form.empCode ?? "",
        required: true,
        placeholder: "EMP-00012",
      },

      {
        name: "fullName",
        label: "Full Name",
        type: "text",
        col: 6,
        value: form.fullName ?? "",
        required: true,
        placeholder: "Employee full name",
      },
      {
        name: "preferredName",
        label: "Preferred Name",
        type: "text",
        col: 3,
        value: form.preferredName ?? "",
        placeholder: "Short name (optional)",
      },
      {
        name: "gender",
        label: "Gender",
        type: "select",
        col: 3,
        value: form.gender ?? "Male",
        options: [
          { label: "Male", value: "Male" },
          { label: "Female", value: "Female" },
          { label: "Other", value: "Other" },
        ],
      },
      {
        name: "dob",
        label: "DOB",
        type: "date",
        col: 3,
        value: form.dob ?? "1998-01-01",
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "maritalStatus",
        label: "Marital Status",
        type: "select",
        col: 3,
        value: form.maritalStatus ?? "Single",
        options: [
          { label: "Single", value: "Single" },
          { label: "Married", value: "Married" },
          { label: "Other", value: "Other" },
        ],
      },
      {
        name: "bloodGroup",
        label: "Blood Group",
        type: "select",
        col: 3,
        value: form.bloodGroup ?? "NA",
        options: [
          { label: "NA", value: "NA" },
          { label: "A+", value: "A+" },
          { label: "A-", value: "A-" },
          { label: "B+", value: "B+" },
          { label: "B-", value: "B-" },
          { label: "O+", value: "O+" },
          { label: "O-", value: "O-" },
          { label: "AB+", value: "AB+" },
          { label: "AB-", value: "AB-" },
        ],
      },

      { type: "header", label: "Contact", name: "p_h2", col: 12 },

      {
        name: "personalEmail",
        label: "Personal Email",
        type: "text",
        col: 4,
        value: form.personalEmail ?? "",
        placeholder: "name@gmail.com",
      },
      {
        name: "workEmail",
        label: "Work Email",
        type: "text",
        col: 4,
        value: form.workEmail ?? "",
        placeholder: "name@company.com",
      },
      {
        name: "mobile",
        label: "Mobile",
        type: "text",
        col: 3,
        value: form.mobile ?? "",
        placeholder: "+91 ...",
      },
      {
        name: "altMobile",
        label: "Alt Mobile",
        type: "text",
        col: 3,
        value: form.altMobile ?? "",
        placeholder: "Optional",
      },
    ];
  }, [form]);

  const orgFields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Joining", name: "o_h1", col: 12 },

      {
        name: "joinDate",
        label: "Join Date",
        type: "text",
        col: 3,
        value: form.joinDate ?? "2025-01-01",
        required: true,
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "probationDays",
        label: "Probation (Days)",
        type: "text",
        col: 3,
        value: form.probationDays ?? 90,
        placeholder: "90",
      },
      {
        name: "noticePeriodDays",
        label: "Notice Period (Days)",
        type: "text",
        col: 3,
        value: form.noticePeriodDays ?? 30,
        placeholder: "30",
      },

      { type: "header", label: "Organization", name: "o_h2", col: 12 },

      {
        name: "businessUnit",
        label: "Business Unit",
        type: "select",
        col: 3,
        value: form.businessUnit ?? "Corporate",
        options: [
          { label: "Corporate", value: "Corporate" },
          { label: "Operations", value: "Operations" },
          { label: "Manufacturing", value: "Manufacturing" },
          { label: "All Units", value: "All Units" },
        ],
      },
      {
        name: "location",
        label: "Location",
        type: "text",
        col: 3,
        value: form.location ?? "",
        placeholder: "Ahmedabad / Mundra ...",
      },
      {
        name: "department",
        label: "Department",
        type: "text",
        col: 3,
        value: form.department ?? "",
        required: true,
        placeholder: "Department",
      },
      {
        name: "subDepartment",
        label: "Sub Dept",
        type: "text",
        col: 3,
        value: form.subDepartment ?? "",
        placeholder: "Optional",
      },
      {
        name: "designation",
        label: "Designation",
        type: "text",
        col: 3,
        value: form.designation ?? "",
        required: true,
        placeholder: "Designation",
      },
      {
        name: "manager",
        label: "Reporting Manager",
        type: "text",
        col: 3,
        value: form.manager ?? "",
        placeholder: "Manager name",
      },
      {
        name: "grade",
        label: "Grade",
        type: "text",
        col: 2,
        value: form.grade ?? "",
        placeholder: "G3 / G4",
      },
      {
        name: "band",
        label: "Band",
        type: "text",
        col: 2,
        value: form.band ?? "",
        placeholder: "B1 / B2 (optional)",
      },
      {
        name: "costCenter",
        label: "Cost Center",
        type: "text",
        col: 3,
        value: form.costCenter ?? "",
        placeholder: "CC-1001",
      },
    ];
  }, [form]);

  const payrollFields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Payroll", name: "pay_h1", col: 12 },

      {
        name: "payrollGroup",
        label: "Payroll Group",
        type: "select",
        col: 3,
        value: form.payrollGroup ?? "Monthly",
        required: true,
        options: [
          { label: "Monthly", value: "Monthly" },
          { label: "Weekly", value: "Weekly" },
        ],
      },
      {
        name: "payCycle",
        label: "Pay Cycle",
        type: "select",
        col: 3,
        value: form.payCycle ?? "Monthly",
        options: [
          { label: "Monthly", value: "Monthly" },
          { label: "Weekly", value: "Weekly" },
        ],
      },
      {
        name: "salaryStructure",
        label: "Salary Structure",
        type: "select",
        col: 3,
        value: form.salaryStructure ?? "Standard",
        options: [
          { label: "Standard", value: "Standard" },
          { label: "Executive", value: "Executive" },
          { label: "Contract", value: "Contract" },
        ],
      },
      {
        name: "ctcAnnual",
        label: "CTC (Annual)",
        type: "text",
        col: 3,
        value: form.ctcAnnual ?? "",
        placeholder: "e.g. 600000",
      },
      {
        name: "taxRegime",
        label: "Tax Regime",
        type: "select",
        col: 3,
        value: form.taxRegime ?? "New",
        options: [
          { label: "New", value: "New" },
          { label: "Old", value: "Old" },
        ],
      },

      { type: "header", label: "Bank Details", name: "pay_h2", col: 12 },

      { name: "bankName", label: "Bank Name", type: "text", col: 4, value: form.bankName ?? "", placeholder: "HDFC / SBI ..." },
      { name: "bankAccNo", label: "Account No", type: "text", col: 4, value: form.bankAccNo ?? "", placeholder: "XXXXXXXXXX" },
      { name: "bankIfsc", label: "IFSC", type: "text", col: 3, value: form.bankIfsc ?? "", placeholder: "HDFC0001234" },
      { name: "bankBranch", label: "Branch", type: "text", col: 4, value: form.bankBranch ?? "", placeholder: "Branch" },
      {
        name: "bankAccType",
        label: "Account Type",
        type: "select",
        col: 3,
        value: form.bankAccType ?? "Savings",
        options: [
          { label: "Savings", value: "Savings" },
          { label: "Current", value: "Current" },
          { label: "Salary", value: "Salary" },
        ],
      },

      { type: "header", label: "Statutory (India)", name: "pay_h3", col: 12 },

      { name: "aadhaar", label: "Aadhaar", type: "text", col: 3, value: form.aadhaar ?? "", placeholder: "Optional / masked" },
      { name: "pan", label: "PAN", type: "text", col: 3, value: form.pan ?? "", placeholder: "ABCDE1234F" },
      { name: "uan", label: "UAN", type: "text", col: 3, value: form.uan ?? "", placeholder: "Optional" },
      { name: "pfNo", label: "PF No", type: "text", col: 3, value: form.pfNo ?? "", placeholder: "Optional" },
      { name: "esicNo", label: "ESIC No", type: "text", col: 3, value: form.esicNo ?? "", placeholder: "Optional" },
    ];
  }, [form]);

  const addressFields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Address", name: "a_h1", col: 12 },

      {
        name: "currentAddress",
        label: "Current Address",
        type: "textarea",
        col: 12,
        value: form.currentAddress ?? "",
        placeholder: "Current address",
      },
      {
        name: "permanentSameAsCurrent",
        label: "Permanent Same as Current?",
        type: "select",
        col: 3,
        value: form.permanentSameAsCurrent ?? "yes",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
      },
      {
        name: "permanentAddress",
        label: "Permanent Address",
        type: "textarea",
        col: 12,
        value: form.permanentAddress ?? "",
        placeholder: "Permanent address (if different)",
      },

      { type: "header", label: "Notes", name: "a_h2", col: 12 },
      {
        name: "remarks",
        label: "Remarks",
        type: "textarea",
        col: 12,
        value: form.remarks ?? "",
        placeholder: "Internal note (optional)",
      },
    ];
  }, [form]);

  /* ---------------------------
      ADD ROW TABLES
  ---------------------------- */
  const emergencyCols: AddRowColumn[] = useMemo(
    () => [
      { key: "name", label: "Name", type: "text", required: true, grid: "minmax(220px,1fr)", placeholder: "Contact name" },
      {
        key: "relation",
        label: "Relation",
        type: "select",
        required: true,
        grid: "160px",
        options: [
          { label: "Father", value: "Father" },
          { label: "Mother", value: "Mother" },
          { label: "Spouse", value: "Spouse" },
          { label: "Sibling", value: "Sibling" },
          { label: "Friend", value: "Friend" },
          { label: "Other", value: "Other" },
        ],
      },
      { key: "phone", label: "Phone", type: "text", required: true, grid: "180px", placeholder: "+91 ..." },
      { key: "altPhone", label: "Alt Phone", type: "text", grid: "180px", placeholder: "Optional" },
      {
        key: "primary",
        label: "Primary",
        type: "select",
        required: true,
        grid: "140px",
        options: [
          { label: "Yes", value: "yes" },
          { label: "No", value: "no" },
        ],
      },
      { key: "address", label: "Address", type: "text", grid: "minmax(260px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateEmergency = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.name || "").trim()) e.name = "Required";
    if (!String(r.relation || "").trim()) e.relation = "Required";
    if (!String(r.phone || "").trim()) e.phone = "Required";
    return e;
  };

  const dependentCols: AddRowColumn[] = useMemo(
    () => [
      { key: "name", label: "Name", type: "text", required: true, grid: "minmax(220px,1fr)" },
      {
        key: "relation",
        label: "Relation",
        type: "select",
        required: true,
        grid: "160px",
        options: [
          { label: "Spouse", value: "Spouse" },
          { label: "Child", value: "Child" },
          { label: "Father", value: "Father" },
          { label: "Mother", value: "Mother" },
          { label: "Other", value: "Other" },
        ],
      },
      { key: "dob", label: "DOB", type: "text", grid: "160px", placeholder: "YYYY-MM-DD" },
      {
        key: "nominee",
        label: "Nominee",
        type: "select",
        grid: "140px",
        options: [
          { label: "No", value: "no" },
          { label: "Yes", value: "yes" },
        ],
      },
      { key: "share", label: "Share %", type: "number", grid: "120px", placeholder: "0" },
    ],
    []
  );

  const validateDependent = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.name || "").trim()) e.name = "Required";
    if (!String(r.relation || "").trim()) e.relation = "Required";
    const share = Number(r.share ?? 0);
    if (!Number.isFinite(share) || share < 0 || share > 100) e.share = "0-100";
    return e;
  };

  const eduCols: AddRowColumn[] = useMemo(
    () => [
      { key: "qualification", label: "Qualification", type: "text", required: true, grid: "220px", placeholder: "B.Tech / MBA" },
      { key: "institute", label: "Institute", type: "text", required: true, grid: "minmax(260px,1fr)" },
      { key: "year", label: "Year", type: "text", grid: "120px", placeholder: "2021" },
      { key: "score", label: "Score", type: "text", grid: "140px", placeholder: "CGPA/%" },
    ],
    []
  );

  const validateEdu = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.qualification || "").trim()) e.qualification = "Required";
    if (!String(r.institute || "").trim()) e.institute = "Required";
    return e;
  };

  const expCols: AddRowColumn[] = useMemo(
    () => [
      { key: "company", label: "Company", type: "text", required: true, grid: "minmax(220px,1fr)" },
      { key: "role", label: "Role", type: "text", required: true, grid: "minmax(220px,1fr)" },
      { key: "from", label: "From", type: "text", grid: "140px", placeholder: "YYYY-MM" },
      { key: "to", label: "To", type: "text", grid: "140px", placeholder: "YYYY-MM" },
      { key: "lastCtc", label: "Last CTC", type: "text", grid: "140px", placeholder: "Optional" },
    ],
    []
  );

  const validateExp = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.company || "").trim()) e.company = "Required";
    if (!String(r.role || "").trim()) e.role = "Required";
    return e;
  };

  /* ---------------------------
      DOCUMENTS (custom upload)
  ---------------------------- */
  const mandatoryDocMissing = useMemo(() => {
    const mandatory = docs.filter((d) => d.mandatory === "yes");
    return mandatory.filter((d) => !String(d.fileName || "").trim()).length;
  }, [docs]);

  const setDoc = (id: string, patch: Partial<DocRow>) => {
    setDocs((prev) => prev.map((d) => (d._id === id ? { ...d, ...patch } : d)));
  };

  const addDocRow = () => {
    setDocs((prev) => [
      ...prev,
      { _id: uid(), docType: "Other", docNo: "", mandatory: "no", status: "PENDING", file: null, fileName: "", remarks: "" },
    ]);
  };

  const removeDocRow = (id: string) => {
    setDocs((prev) => prev.filter((d) => d._id !== id));
  };

  /* ---------------------------
      SUBMIT
  ---------------------------- */
  const submit = () => {
    const empCode = String(form.empCode || "").trim();
    const fullName = String(form.fullName || "").trim();
    const joinDate = String(form.joinDate || "").trim();
    const department = String(form.department || "").trim();
    const designation = String(form.designation || "").trim();
    const payrollGroup = String(form.payrollGroup || "").trim();

    if (!empCode || !fullName) return toast.error("Employee Code and Full Name are required.");
    if (!joinDate) return toast.error("Join Date is required.");
    if (!department || !designation) return toast.error("Department and Designation are required.");
    if (!payrollGroup) return toast.error("Payroll Group is required.");

    // Emergency at least 1 valid
    if (!emergency.length || emergency.some((x) => Object.keys(validateEmergency(x)).length)) {
      return toast.error("Add at least one valid Emergency Contact.");
    }

    // Permanent address copy if same
    const same = String(form.permanentSameAsCurrent || "yes").toLowerCase() === "yes";
    const permanentAddress = same ? String(form.currentAddress || "") : String(form.permanentAddress || "");

    // Mandatory docs check
    if (mandatoryDocMissing > 0) {
      return toast.error(`Upload mandatory documents (${mandatoryDocMissing} missing).`);
    }

    const payload = {
      ...form,
      permanentAddress,
      emergencyContacts: emergency.map((r, i) => ({ sno: i + 1, ...r })),
      dependents: dependents.map((r, i) => ({ sno: i + 1, ...r })),
      education: education.map((r, i) => ({ sno: i + 1, ...r })),
      experience: experience.map((r, i) => ({ sno: i + 1, ...r })),
      documents: docs.map((d, i) => ({
        sno: i + 1,
        docType: d.docType,
        docNo: d.docNo,
        mandatory: d.mandatory,
        status: d.status,
        fileName: d.fileName,
        remarks: d.remarks,
        // IMPORTANT: actual File upload should be handled via FormData API later
      })),
    };

    toast.success(action === "edit" ? "Employee updated." : "Employee created.");
  };

  /* ---------------------------
      UI (Accordion)
  ---------------------------- */
  const items = useMemo(() => {
    return [
      {
        id: "personal",
        header: <AccordionHeader title="1. Personal & Contact" hint="Identity + contact basics" />,
        content: (
          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <DynamicForm layout={12} fields={personalFields} onChange={(n, v) => setForm((p) => ({ ...p, [n]: v }))} />
          </div>
        ),
      },
      {
        id: "org",
        header: <AccordionHeader title="2. Joining & Organization" hint="Joining date + BU/Dept/Designation" />,
        content: (
          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <DynamicForm layout={12} fields={orgFields} onChange={(n, v) => setForm((p) => ({ ...p, [n]: v }))} />
          </div>
        ),
      },
      {
        id: "payroll",
        header: <AccordionHeader title="3. Payroll, Bank & Statutory" hint="Payroll group + bank + PF/ESI" />,
        content: (
          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <DynamicForm layout={12} fields={payrollFields} onChange={(n, v) => setForm((p) => ({ ...p, [n]: v }))} />
          </div>
        ),
      },
      {
        id: "address",
        header: <AccordionHeader title="4. Address & Notes" hint="Current + permanent + remarks" />,
        content: (
          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <DynamicForm layout={12} fields={addressFields} onChange={(n, v) => setForm((p) => ({ ...p, [n]: v }))} />
          </div>
        ),
      },
      {
        id: "emergency",
        header: <AccordionHeader title="5. Emergency Contacts" hint="At least one primary contact" required />,
        content: (
          <AddRowTablePro
            title="Emergency Contacts"
            subtitle="At least 1 required. Mark exactly one as Primary (recommended)."
            columns={emergencyCols}
            rows={emergency}
            onChange={setEmergency}
            createEmptyRow={() => ({ name: "", relation: "Father", phone: "", altPhone: "", primary: "yes", address: "" })}
            validateRow={validateEmergency}
            maxRows={10}
            showSno
          />
        ),
      },
      {
        id: "dependents",
        header: <AccordionHeader title="6. Dependents / Nominees" hint="Optional but recommended for benefits" />,
        content: (
          <AddRowTablePro
            title="Dependents"
            subtitle="Optional. Capture nominees for insurance / benefits."
            columns={dependentCols}
            rows={dependents}
            onChange={setDependents}
            createEmptyRow={() => ({ name: "", relation: "Spouse", dob: "", nominee: "no", share: 0 })}
            validateRow={validateDependent}
            maxRows={20}
            showSno
          />
        ),
      },
      {
        id: "education",
        header: <AccordionHeader title="7. Education" hint="Optional - add qualifications" />,
        content: (
          <AddRowTablePro
            title="Education"
            subtitle="Optional. Add highest to lowest qualification."
            columns={eduCols}
            rows={education}
            onChange={setEducation}
            createEmptyRow={() => ({ qualification: "", institute: "", year: "", score: "" })}
            validateRow={validateEdu}
            maxRows={30}
            showSno
          />
        ),
      },
      {
        id: "experience",
        header: <AccordionHeader title="8. Experience" hint="Optional - previous employment" />,
        content: (
          <AddRowTablePro
            title="Experience"
            subtitle="Optional. Add previous employers if applicable."
            columns={expCols}
            rows={experience}
            onChange={setExperience}
            createEmptyRow={() => ({ company: "", role: "", from: "", to: "", lastCtc: "" })}
            validateRow={validateExp}
            maxRows={30}
            showSno
          />
        ),
      },
      {
        id: "docs",
        header: (
          <AccordionHeader
            title="9. Documents Upload"
            hint={`Mandatory missing: ${mandatoryDocMissing}`}
            required={mandatoryDocMissing > 0}
          />
        ),
        content: (
          <div className="border bg-[hsl(var(--background))] p-3 rounded-none">
            <DocumentsTable docs={docs} setDoc={setDoc} addDocRow={addDocRow} removeDocRow={removeDocRow} />
          </div>
        ),
      },
    ];
  }, [
    personalFields,
    orgFields,
    payrollFields,
    addressFields,
    emergencyCols,
    emergency,
    dependents,
    education,
    experience,
    docs,
    mandatoryDocMissing,
  ]);

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-3 py-3 md:px-4 md:py-4 flex flex-col gap-3 rounded-none">
          <SmartAccordion items={items} mode="multiple" defaultOpenIds={["personal", "org"]} />

          <div className="border-t pt-3 flex items-center justify-between gap-3 text-xs">
            <div className="text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>
                Mandatory docs missing: <span className="text-foreground font-medium">{mandatoryDocMissing}</span>
              </span>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => onClose?.()}>
                Cancel
              </Button>
              <Button className="rounded-none text-xs" onClick={submit}>
                Save Employee
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(EmployeeForm as any).formMeta = formMeta;

/* ---------------- UI helpers ---------------- */

function AccordionHeader({
  title,
  hint,
  required,
}: {
  title: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-semibold truncate">{title}</div>
        {hint ? <div className="text-[11px] text-muted-foreground truncate">{hint}</div> : null}
      </div>

      {required ? (
        <span className="border px-2 py-[2px] text-[11px] text-red-600 border-red-600 bg-red-500/5 rounded-none">
          Required
        </span>
      ) : null}
    </div>
  );
}

/* ---------------- Documents table (custom upload) ---------------- */

function DocumentsTable({
  docs,
  setDoc,
  addDocRow,
  removeDocRow,
}: {
  docs: DocRow[];
  setDoc: (id: string, patch: Partial<DocRow>) => void;
  addDocRow: () => void;
  removeDocRow: (id: string) => void;
}) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-xs font-semibold">Documents</div>
          <div className="text-[11px] text-muted-foreground">Upload mandatory proofs and keep status updated.</div>
        </div>

        <button
          type="button"
          onClick={addDocRow}
          className="border px-3 py-1 text-xs rounded-none hover:bg-[hsl(var(--card))] inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Document
        </button>
      </div>

      <div className="min-w-[980px] border">
        <div className="grid grid-cols-[60px_220px_180px_120px_160px_140px_1fr_60px] bg-[hsl(var(--card))] border-b text-xs font-semibold">
          <CellH>S.No</CellH>
          <CellH>Type</CellH>
          <CellH>Doc No</CellH>
          <CellH>Mandatory</CellH>
          <CellH>Status</CellH>
          <CellH>File</CellH>
          <CellH>Remarks</CellH>
          <CellH> </CellH>
        </div>

        {docs.map((d, idx) => (
          <div key={d._id} className="grid grid-cols-[60px_220px_180px_120px_160px_140px_1fr_60px] border-b text-xs">
            <Cell>{idx + 1}</Cell>

            <Cell>
              <select
                value={d.docType}
                onChange={(e) => setDoc(d._id, { docType: e.target.value })}
                className="w-full border bg-[hsl(var(--background))] px-2 py-1 rounded-none outline-none"
              >
                {DOC_TYPES.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </Cell>

            <Cell>
              <input
                value={d.docNo}
                onChange={(e) => setDoc(d._id, { docNo: e.target.value })}
                className="w-full border bg-[hsl(var(--background))] px-2 py-1 rounded-none outline-none"
                placeholder="Optional"
              />
            </Cell>

            <Cell>
              <select
                value={d.mandatory}
                onChange={(e) => setDoc(d._id, { mandatory: e.target.value as any })}
                className="w-full border bg-[hsl(var(--background))] px-2 py-1 rounded-none outline-none"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </Cell>

            <Cell>
              <select
                value={d.status}
                onChange={(e) => setDoc(d._id, { status: e.target.value as DocStatus })}
                className={cn(
                  "w-full border px-2 py-1 rounded-none outline-none",
                  d.status === "VERIFIED"
                    ? "border-green-600 text-green-700 bg-green-500/5"
                    : d.status === "REJECTED"
                    ? "border-red-600 text-red-700 bg-red-500/5"
                    : d.status === "SUBMITTED"
                    ? "border-blue-600 text-blue-700 bg-blue-500/5"
                    : "border-amber-600 text-amber-700 bg-amber-500/5"
                )}
              >
                <option value="PENDING">PENDING</option>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </Cell>

            <Cell>
              <label className="border px-2 py-1 rounded-none bg-[hsl(var(--background))] cursor-pointer inline-flex items-center gap-2 w-full justify-center">
                <FileUp className="w-4 h-4" />
                <span className="truncate">{d.fileName ? "Replace" : "Choose"}</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    if (!f) return;
                    setDoc(d._id, { file: f, fileName: f.name, status: d.status === "VERIFIED" ? "VERIFIED" : "SUBMITTED" });
                  }}
                />
              </label>
              {d.fileName ? <div className="text-[11px] text-muted-foreground mt-1 truncate">{d.fileName}</div> : null}
            </Cell>

            <Cell>
              <input
                value={d.remarks}
                onChange={(e) => setDoc(d._id, { remarks: e.target.value })}
                className="w-full border bg-[hsl(var(--background))] px-2 py-1 rounded-none outline-none"
                placeholder="Optional"
              />
            </Cell>

            <Cell right>
              <button
                type="button"
                onClick={() => removeDocRow(d._id)}
                className="border px-2 py-1 rounded-none hover:bg-[hsl(var(--card))] inline-flex items-center justify-center"
                title="Remove"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </Cell>
          </div>
        ))}

        {!docs.length ? <div className="p-3 text-xs text-muted-foreground">No documents added.</div> : null}
      </div>
    </div>
  );
}

function CellH({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return <div className={cn("px-2 py-2", right ? "text-right" : "text-left")}>{children}</div>;
}

function Cell({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: boolean;
}) {
  return <div className={cn("px-2 py-2", right ? "text-right" : "text-left")}>{children}</div>;
}
