// src/views/org/superadmin/roleauth/roleauth.types.ts
export type PageMeta = {
  limit: number;
  offset: number;
  count: number;
};

export type TenantRow = {
  tenant_id: string;
  user_id: number;
  display_name: string;
  email: string;
  org_name?: string | null;
  modules_count: number;
  superadmin_exists: boolean;
  superadmin_role_uuid?: string | null;
  superadmin_status?: string | null; // active/inactive
};

export type TenantsListResponse = {
  meta: PageMeta;
  items: TenantRow[];
};

export type RoleOption = {
  uuid: string;
  module_name: string;
  mainmenu: string;
  menu_group: string;
  submenulabel: string;
  actions: string; // labels comma string
  selected_actions: string[]; // action_key (lowercase)
};

export type RoleOptionsResponse = {
  tenant_id: string;
  user_id: number;
  superadmin_exists: boolean;
  superadmin_role_uuid?: string | null;
  allowed_modules: string[];
  options: RoleOption[];
  server_time: string;
};

export type SaveSuperAdminPermissionsRequest = {
  permissions: { option_uuid: string; actions: string[] }[];
};

export type SaveResult = {
  ok: boolean;
  tenant_id: string;
  superadmin_role_uuid: string;
  created: boolean;
  message?: string | null;
  time: string;
};