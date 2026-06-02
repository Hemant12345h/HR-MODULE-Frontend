// src/views/org/superadmin/allloginlogs/allloginlogs.types.ts

export type AllLoginLogRow = {
  tenant_id: string;
  org_name: string;
  display_name: string;
  email: string;
  login_type: string;
  status: string;
  failure_reason: string;
  ip_address: string;
  user_agent: string;
  activity_page: string;
  activity_at: string;
  created_at: string;
  total_active_time: string;
  active_slots: string;
};

export type AllLoginLogsResponse = {
  items: AllLoginLogRow[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};