// src\views\org\superadmin\helpcontent\types.ts

export type HelpWorkflowStatus =
  | "browse"
  | "draft"
  | "submitted"
  | "approved"
  | "rejected"
  | "reverted";

export type HelpEntityStatus =
  | "draft"
  | "submitted"
  | "approved"
  | "renewed"
  | "rejected"
  | "reverted"
  | "inactive";

export type HelpCounts = {
  draft: number;
  submitted: number;
  approved: number;
  rejected: number;
  reverted: number;
};

export type HelpTopicRow = {
  menu_code: string;
  module_key: string;
  module_label: string;
  topic_label: string;
  route?: string | null;
  main_menu?: string | null;
  menu_group?: string | null;
};

export type HelpDocRow = {
  help_doc_uuid: string;
  menu_code: string;
  title: string;
  subtitle: string;
  status: HelpEntityStatus;
  version_no: number | null;
  parent_id?: number | null;
  last_id?: number | null;
  is_latest?: boolean;
  created_dt: string;
  updated_dt: string;
  created_by_name: string;
};

export type HelpVideoRow = {
  help_video_uuid: string;
  menu_code: string;
  title: string;
  subtitle: string;
  description: string;
  video_source_type: "upload" | "embed" | "url";
  file_url?: string | null;
  embed_url?: string | null;
  thumbnail_url?: string | null;
  duration_sec?: number | null;
  sort_order?: number | null;
  status: HelpEntityStatus;
  version_no: number | null;
  parent_id?: number | null;
  last_id?: number | null;
  is_latest?: boolean;
  created_dt: string;
  updated_dt: string;
  created_by_name: string;
};

export type HelpDocDetail = HelpDocRow & {
  payload_kind: "lexical";
  payload_text: string;
  approved_dt?: string | null;
  updated_by_name?: string | null;
  is_under_renewal?: boolean;
};

export type HelpVideoDetail = HelpVideoRow & {
  file_name?: string | null;
  mime_type?: string | null;
  size_bytes?: number | null;
  approved_dt?: string | null;
  updated_by_name?: string | null;
  is_under_renewal?: boolean;
};

export type HelpDocUpsertPayload = {
  menu_code: string;
  title: string;
  subtitle?: string | null;
  payload_text: string;
  action: "save_draft" | "submit";
};

export type HelpVideoUpsertPayload = {
  menu_code: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  video_source_type: "upload" | "embed" | "url";
  embed_url?: string | null;
  file_url?: string | null;
  thumbnail_url?: string | null;
  duration_sec?: number | null;
  sort_order?: number | null;
  action: "save_draft" | "submit";
};

export type HelpActivityRow = {
  activity_id: string;
  entity_uuid: string;
  activity_title: string;
  activity_type?: string | null;
  remarks?: string | null;
  username: string;
  activity_dt: string;
  menu_code?: string | null;
  entity?: string | null;
};

export type HelpListEntity = "document" | "video";
export type EditorMode = "create" | "edit" | "view" | "renew";