// src/views/org/superadmin/vms/tabs/synclogs/synclogs.types.ts

export type SyncLogStatusFilter = "ALL" | "success" | "failed";

export type SyncLogRow = {
  log_id: string;
  tenant_id?: string | null;
  imo_no?: string | null;
  table_name?: string | null;
  row_key_name?: string | null;
  row_key_value?: string | null;
  action?: string | null;
  status?: string | null;
  error_message?: string | null;
  error_stack?: string | null;
  payload?: any;
  created_at?: string | null;
  created_at_utc?: string | null;
  timezone?: string | null;
};

export type SyncLogsListResponse = {
  page: number;
  limit: number;
  total: number;
  timezone?: string | null;
  rows: SyncLogRow[];
};

export type DeleteSyncLogsResponse = {
  deleted_count: number;
};