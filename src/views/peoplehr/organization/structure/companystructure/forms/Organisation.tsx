"use client";

import { useState } from "react";
import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type OrganisationProps = {
  action?: string;           
  onClose?: () => void;
};

export const formMeta = {
  title: "Update Organisation Details",
  subtitle: "Manage your company profile, legal details & documents.",
};

function Organisation({ onClose, action }: OrganisationProps) { 
  const [form, setForm] = useState<Record<string, FieldValue>>({});

  const fields: DynamicField[] = [
    {
      name: "logo",
      label: "Company Logo",
      type: "image",
      col: 12,
      max: 1,
      value: form.logo ?? null,
    },
    {
      name: "companyName",
      label: "Company Name",
      type: "text",
      col: 6,
      value: form.companyName ?? "",
    },
    {
      name: "legalName",
      label: "Legal Registered Name",
      type: "text",
      col: 6,
      value: form.legalName ?? "",
    },
    {
      name: "website",
      label: "Website",
      type: "text",
      col: 6,
      value: form.website ?? "",
    },
    {
      name: "email",
      label: "Official Email",
      type: "email",
      col: 6,
      value: form.email ?? "",
    },

    {
      name: "phone",
      label: "Main Contact Number",
      type: "text",
      col: 4,
      value: form.phone ?? "",
    },
    {
      name: "industry",
      label: "Industry Type",
      type: "combo",
      col: 4,
      value: form.industry ?? "",
      options: [
        { label: "IT Services", value: "it-services" },
        { label: "Manufacturing", value: "manufacturing" },
        { label: "Construction", value: "construction" },
        { label: "Logistics", value: "logistics" },
        { label: "Retail", value: "retail" },
      ],
    },
    {
      name: "companyType",
      label: "Company Type",
      type: "select",
      col: 4,
      value: form.companyType ?? "",
      options: [
        { label: "Private Limited", value: "pvt-ltd" },
        { label: "Public Limited", value: "pub-ltd" },
        { label: "LLP", value: "llp" },
        { label: "Partnership", value: "partnership" },
        { label: "Proprietorship", value: "proprietorship" },
      ],
    },

    {
      name: "gst",
      label: "GST Number",
      type: "text",
      col: 4,
      value: form.gst ?? "",
    },
    {
      name: "pan",
      label: "PAN Number",
      type: "text",
      col: 4,
      value: form.pan ?? "",
    },
    {
      name: "tan",
      label: "TAN Number",
      type: "text",
      col: 4,
      value: form.tan ?? "",
    },

    {
      name: "address",
      label: "Registered Address",
      type: "textarea",
      col: 12,
      value: form.address ?? "",
    },

    {
      name: "city",
      label: "City",
      type: "text",
      col: 4,
      value: form.city ?? "",
    },
    {
      name: "state",
      label: "State",
      type: "combo",
      col: 4,
      value: form.state ?? "",
      options: [
        { label: "Maharashtra", value: "maharashtra" },
        { label: "Gujarat", value: "gujarat" },
        { label: "Delhi", value: "delhi" },
        { label: "Karnataka", value: "karnataka" },
        { label: "Tamil Nadu", value: "tamil-nadu" },
      ],
    },
    {
      name: "pincode",
      label: "Pincode",
      type: "number",
      col: 4,
      value: form.pincode ?? "",
    },

    {
      name: "companyRegCertificate",
      label: "Registration Certificate",
      type: "file-view",
      col: 6,
      accept: "application/pdf",
      value: form.companyRegCertificate ?? null,
    },

    {
      name: "about",
      label: "About Company",
      type: "textarea",
      col: 12,
      value: form.about ?? "",
    },
  ];

  const submitForm = () => {
    alert("Organisation details saved!");
  };

  return (
    <div className="p-6">
      <Card className="p-6 rounded-2xl relative">
        <DynamicForm
          fields={fields}
          onChange={(name, value) =>
            setForm((prev) => ({ ...prev, [name]: value }))
          }
        />

        <div className="flex justify-end mt-6 gap-3">
          <Button variant="outline" onClick={() => onClose?.()}>
            Cancel
          </Button>
          <Button onClick={submitForm}>Save</Button>
        </div>

        <pre className="mt-6 p-4 bg-black text-green-400 rounded-lg text-xs">
          {JSON.stringify(form, null, 2)}
        </pre>
      </Card>
    </div>
  );
}

(Organisation as any).formMeta = formMeta;

export default Organisation;
