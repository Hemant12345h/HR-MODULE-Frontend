export type ApprovalTab = "documents" | "videos";
export type ApprovalAction = "approve" | "reject" | "revert";

export type SubmittedDocRow = {
  help_doc_uuid: string;
  menu_code: string;
  title: string;
  subtitle: string;
  status: "submitted";
  version_no: number | null;
  created_dt: string;
  created_by_name: string;
};

export type SubmittedVideoRow = {
  help_video_uuid: string;
  menu_code: string;
  title: string;
  subtitle: string;
  status: "submitted";
  version_no: number | null;
  video_source_type: "upload" | "embed" | "url";
  created_dt: string;
  created_by_name: string;
};

export type HelpDocDetail = {
  help_doc_uuid: string;
  menu_code: string;
  title: string;
  subtitle: string;
  payload_kind: "lexical";
  payload_text: string;
  status: string;
  version_no: number | null;
  parent_id?: number | null;
  last_id?: number | null;
  is_latest?: boolean;
  is_under_renewal?: boolean;
  approved_dt?: string | null;
  created_dt: string;
  updated_dt: string;
  created_by_name: string;
  updated_by_name?: string | null;
};

export type HelpVideoDetail = {
  help_video_uuid: string;
  menu_code: string;
  title: string;
  subtitle: string;
  description: string;
  video_source_type: "upload" | "embed" | "url";
  file_url?: string | null;
  embed_url?: string | null;
  thumbnail_url?: string | null;
  file_name?: string | null;
  mime_type?: string | null;
  size_bytes?: number | null;
  duration_sec?: number | null;
  sort_order?: number | null;
  status: string;
  version_no: number | null;
  parent_id?: number | null;
  last_id?: number | null;
  is_latest?: boolean;
  is_under_renewal?: boolean;
  approved_dt?: string | null;
  created_dt: string;
  updated_dt: string;
  created_by_name: string;
  updated_by_name?: string | null;
};

export type HelpDocUpsertPayload = {
  menu_code: string;
  title: string;
  subtitle?: string | null;
  payload_text: string;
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