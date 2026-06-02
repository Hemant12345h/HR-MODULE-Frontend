"use client";

export type UserStatus = "active" | "inactive";

export type UserView = {
  uid: string;
  user_id: number;

  email: string;
  email_verified: boolean;

  display_name?: string | null;
  avatar_file_id?: string | null;

  status: UserStatus;
  tenant_id?: string | null;

  created_at?: string;
  updated_at?: string;

  role_uuids?: string[]; // ✅ already used by form

  // ✅ NEW: BU association (uuid list)
  bu_uuids?: string[];

  employee_code?: string | null;
  phone?: string | null;

  designation_uuid?: string | null;
  designation_label?: string | null;

  department_uuid?: string | null;
  department_label?: string | null;

  photo_path?: string | null;
};

export type UserCreateRequest = {
  email: string;
  display_name?: string | null;
  avatar_file_id?: string | null;
  status?: UserStatus;

  role_uuids?: string[]; 
  bu_uuids?: string[];   
};

export type UserUpdateRequest = {
  email?: string;
  display_name?: string | null;
  avatar_file_id?: string | null;
  status?: UserStatus;

  role_uuids?: string[]; 
  bu_uuids?: string[];   
};



export type UserStatusChangeRequest = {
  status: UserStatus;
  remarks: string;
};

export type UserDeleteRequest = {
  remarks: string;
};

export type UserLogView = {
  log_id: string;
  uid: string;

  action:
    | "create"
    | "update"
    | "delete"
    | "activate"
    | "deactivate"
    | "resend_join_email"
    | string;

  field?: string | null;
  old_value?: string | null;
  new_value?: string | null;

  remarks?: string | null;

  actor_user_id?: number | null;
  actor_email?: string | null;

  ip?: string | null;
  ua?: string | null;

  created_at: string; // ISO
};

/* ================= USER DETAILS (org.users_details) ================= */

export type UserDetailsView = {
  uid: string;
  user_id: number;

  first_name?: string | null;
  last_name?: string | null;

  phone?: string | null;
  phone_alt?: string | null;

  dob?: string | null; // YYYY-MM-DD

  employee_code?: string | null;
  join_date?: string | null; // YYYY-MM-DD

  designation_uuid?: string | null;
  department_uuid?: string | null;
  location_uuid?: string | null;
  cost_center_uuid?: string | null;

  reporting_user_id?: number | null;

  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;

  gender_uuid?: string | null;
  emergency_relation_uuid?: string | null;

  notes?: string | null;

  photo_path?: string | null; // url
};

export type UserDetailsUpsertRequest = {
  first_name?: string | null;
  last_name?: string | null;

  phone?: string | null;
  phone_alt?: string | null;

  dob?: string | null; 

  employee_code?: string | null;
  join_date?: string | null; 

  designation_uuid?: string | null;
  department_uuid?: string | null;
  location_uuid?: string | null;
  cost_center_uuid?: string | null;

  reporting_user_id?: number | null;

  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;

  gender_uuid?: string | null;
  emergency_relation_uuid?: string | null;

  notes?: string | null;
};
