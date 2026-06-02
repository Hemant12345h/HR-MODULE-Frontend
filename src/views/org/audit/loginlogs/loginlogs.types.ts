// src/views/org/audit/loginlogs/loginlogs.types.ts

export type LoginLogRow = {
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

export type LoginLogsResponse = {
  items: LoginLogRow[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  filters: {
    from_date: string;
    to_date: string;
    status: string;
    login_type: string;
    search: string;
    timezone?: string;
  };
};