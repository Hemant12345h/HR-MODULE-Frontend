// erp-frontend\src\views\org\org-structure\companystructure\org.types.ts

"use client";

/* =========================================================
   BACKEND-ALIGNED TYPES (snake_case)
========================================================= */

export type OrganisationView = {
  org_uuid: string;
  tenant_id?: string | null;

  org_code: string;
  org_name: string;
  org_short_name?: string | null;

  legal_name?: string | null;
  company_type?: string | null;
  industry?: string | null;

  website?: string | null;
  email?: string | null;
  phone?: string | null;

  reg_no?: string | null;
  gst_no?: string | null;
  pan_no?: string | null;
  tan_no?: string | null;

  timezone?: string | null;
  currency?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

  // stored keys (e.g. "org/<file>")
  logo_doc_url?: string | null;
  reg_doc_url?: string | null;

  about?: string | null;

  cby_name?: string | null;
  cdt: string;
  uby_name?: string | null;
  udt: string;
  dby_name?: string | null;
  ddt?: string | null;
};

export type BusinessUnitView = {
  bu_uuid: string;
  tenant_id?: string | null;

  unit_code: string;
  unit_name: string;
  unit_short_name?: string | null;
  internal_ref?: string | null;

  parent_bu_uuid?: string | null;

  business_line?: string | null;
  region?: string | null;
  country?: string | null;
  timezone?: string | null;
  currency?: string | null;
  go_live_date?: string | null; // YYYY-MM-DD

  official_email?: string | null;
  official_phone?: string | null;

  unit_head?: string | null;
  unit_head_email?: string | null;
  unit_head_phone?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  address_country?: string | null;

  status?: "active" | "on-hold" | "inactive";

  hr_enabled?: boolean | null;
  payroll_enabled?: boolean | null;
  attendance_enabled?: boolean | null;

  // stored key (e.g. "org/<file>")
  logo_doc_url?: string | null;

  notes?: string | null;

  cby_name?: string | null;
  cdt: string;
  uby_name?: string | null;
  udt: string;
  dby_name?: string | null;
  ddt?: string | null;
};

/* =========================================================
   BACKEND REQUEST DTOs (multipart JSON part "data")
========================================================= */

export type UpsertOrganisationRequest = {
  org_code: string;
  org_name: string;

  org_short_name?: string | null;
  legal_name?: string | null;
  company_type?: string | null;
  industry?: string | null;

  website?: string | null;
  email?: string | null;
  phone?: string | null;

  reg_no?: string | null;
  gst_no?: string | null;
  pan_no?: string | null;
  tan_no?: string | null;

  timezone?: string | null;
  currency?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

  // IMPORTANT:
  // - omit => keep existing
  // - null => delete existing (handler converts null -> "")
  logo_doc_url?: null;
  reg_doc_url?: null;

  about?: string | null;
};

export type UpsertBusinessUnitRequest = {
  unit_code: string;
  unit_name: string;

  unit_short_name?: string | null;
  internal_ref?: string | null;

  // IMPORTANT (repo update sets parent every time):
  // - send existing UUID to keep
  // - send null to clear
  parent_bu_uuid?: string | null;

  business_line?: string | null;
  region?: string | null;
  country?: string | null;
  timezone?: string | null;
  currency?: string | null;
  go_live_date?: string | null;

  official_email?: string | null;
  official_phone?: string | null;

  unit_head?: string | null;
  unit_head_email?: string | null;
  unit_head_phone?: string | null;

  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  address_country?: string | null;

  status?: "active" | "on-hold" | "inactive";

  hr_enabled?: boolean | null;
  payroll_enabled?: boolean | null;
  attendance_enabled?: boolean | null;

  // IMPORTANT:
  // - omit => keep existing
  // - null => delete existing (handler converts null -> "")
  logo_doc_url?: null;

  notes?: string | null;
};
