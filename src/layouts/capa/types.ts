// src/layouts/tasks/tasks.types.ts

export type CapaTaskStatus =
  | "RAISED"
  | "IN_PROGRESS"
  | "REQUESTED_CLOSURE"
  | "CLOSED"
  | "MERGED";

export type CapaTaskRow = {
  ca_uuid: string;
  ca_display_no: string;
  title: string;
  description?: string | null;
  module_name?: string | null;
  vessel_name?: string | null;
  assigned_to_name?: string | null;
  target_date?: string | null;
  priority?: string | null;
  status: CapaTaskStatus | string;
  created_at?: string | null;
};

export type CapaListResp = {
  rows: CapaTaskRow[];
  total: number;
};