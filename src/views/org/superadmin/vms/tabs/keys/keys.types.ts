// src/views/org/superadmin/vms/tabs/keys/keys.types.ts
export type VmsTenantOption = {
  tenant_id: string;
  name: string;
  status: string;
};

export type VmsKeyStatusFilter =
  | "ALL"
  | "ACTIVE"
  | "EXPIRING"
  | "EXPIRED"
  | "REVOKED"
  | "BLOCKED"
  | "NA";


export type VmsKeyGridRow = {
  vessel_id: number;
  vessel_uuid: string;
  vessel_name: string;
  vessel_code?: string | null;
  imo?: string | null;
  vessel_status?: string | null;

  customer_name?: string | null;

  offline_key_id?: number | null;
  offline_key_uuid?: string | null;
  offline_key?: string | null;

  license_status?: string | null;
  activation_status?: string | null;

  activated_at?: string | null;
  expires_at?: string | null;
  last_seen_at?: string | null;

  remarks?: string | null;
  key_created_at?: string | null;
  key_updated_at?: string | null;

  computed_status: string;
  expiry_bucket: "na" | "expired" | "expiring" | "valid";
  has_key: boolean;
};



export type VmsKeyDetail = {
  offline_key_id: number;
  offline_key_uuid: string;
  offline_key: string;
  imo_no?: string | null;
  vessel_uuid?: string | null;
  vessel_name?: string | null;
  customer_name?: string | null;
  license_status: string;
  activation_status: string;
  activated_at?: string | null;
  expires_at?: string | null;
  last_seen_at?: string | null;
  remarks?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  tenant_id?: string | null;
};



export type VmsKeyCreateRequest = {
  tenant_id: string;
  vessel_uuid: string;
  expires_at: string;
  remarks?: string | null;
  public_key_pem?: string | null;
};

export type VmsKeyRenewRequest = {
  tenant_id: string;
  expires_at: string;
  remarks?: string | null;
};

export type VmsKeyTerminateRequest = {
  tenant_id: string;
  remarks?: string | null;
};

export type VmsKeyLogRow = {
  log_id: number;
  log_uuid: string;
  offline_key_id?: number | null;
  offline_key_uuid?: string | null;
  vessel_uuid?: string | null;
  vessel_name?: string | null;
  tenant_name?: string | null;
  action: string;
  remarks?: string | null;
  prev_json?: any;
  new_json?: any;
  created_at: string;
  created_by?: number | null;
  created_by_name?: string | null;
};