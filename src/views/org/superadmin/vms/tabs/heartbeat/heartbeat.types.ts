// src/views/org/superadmin/vms/tabs/heartbeat/heartbeat.types.ts

export type HeartbeatViewMode = "grouped" | "details";

export type HeartbeatLabelValue = {
  label?: string | null;
  value?: string | null;
};

export type HeartbeatPendingRow = {
  table_key?: string | null;
  table_name?: string | null;
  pending_count?: number | null;
};

export type HeartbeatBaseInfo = {
  source?: string | null;
  message?: string | null;
  pid?: number | null;

  agent_status?: string | null;
  db_status?: string | null;
  backend_status?: string | null;
  current_job?: string | null;
  is_busy?: boolean | null;
  busy_since?: string | null;

  last_error?: HeartbeatLabelValue | null;
  last_success?: HeartbeatLabelValue | null;

  pending_rows_status?: string | null;
  pending_rows?: HeartbeatPendingRow[] | null;
  diagnostics?: HeartbeatLabelValue[] | null;
  raw_payload?: any;
};

export type HeartbeatDetailRow = HeartbeatBaseInfo & {
  org_name?: string | null;
  vessel_code?: string | null;
  vessel_name?: string | null;
  imo_no?: string | null;
  heartbeat_at?: string | null;
  created_at?: string | null;
};

export type HeartbeatGroupedRow = HeartbeatBaseInfo & {
  org_name?: string | null;
  vessel_code?: string | null;
  vessel_name?: string | null;
  imo_no?: string | null;
  total_entries?: number | null;
  max_heartbeat_at?: string | null;
  max_created_at?: string | null;

  last_source?: string | null;
  last_message?: string | null;
  last_pid?: number | null;
  last_agent_status?: string | null;
  last_db_status?: string | null;
  last_backend_status?: string | null;
  last_current_job?: string | null;
  last_is_busy?: boolean | null;
  last_busy_since?: string | null;
};

export type HeartbeatResponseMeta = {
  from_date?: string;
  to_date?: string;
  count: number;
};

export type HeartbeatDetailResponse = {
  data: HeartbeatDetailRow[];
  meta: HeartbeatResponseMeta;
};

export type HeartbeatGroupedResponse = {
  data: HeartbeatGroupedRow[];
  meta: HeartbeatResponseMeta;
};