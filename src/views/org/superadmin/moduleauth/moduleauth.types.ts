export type UserSummary = {
  tenant_id: string;
  user_id: number;
  uid: string;
  email: string;

  name: string;
  phone: string;
  address: string;

  org_name?: string | null;
  org_email?: string | null;
};

export type PendingRequestRow = {
  user: UserSummary;
  requested_at: string; // RFC3339
  requested: string[]; // module keys
};

export type ApprovedAdminRow = {
  tenant_id: string;

  org_name?: string | null;
  org_email?: string | null;

  admin_uid: string;
  admin_user_id: number;
  admin_email: string;

  active_modules: string[];
};

export type ModulePickItem = {
  id: number;
  module_key: string;
  label: string;
  description: string;
  seq: number;

  requested: boolean;
  checked: boolean;
};

export type UserModulesFormData = {
  user: UserSummary;
  modules: ModulePickItem[];
};