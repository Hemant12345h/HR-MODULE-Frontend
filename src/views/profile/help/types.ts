export type HelpAssetKind = "document" | "video";
export type HelpFeedbackType = "feedback" | "contact";
export type HelpFeedbackMode = "general" | "topic";
export type HelpPriority = "low" | "normal" | "high";
export type HelpFeedbackStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed"
  | "cancelled";

export type HelpTreeNode = {
  key: string;
  label: string;
  path: string[];
  children?: HelpTreeNode[];
  route?: string;
  type?: "main" | "group" | "topic";
};

export type HelpTopicAssetRow = {
  asset_uuid: string;
  topic_key: string;
  kind: HelpAssetKind;

  title: string;
  subtitle?: string | null;
  description?: string | null;

  thumbnail_url?: string | null;
  file_url?: string | null;
  embed_url?: string | null;

  lexical_json?: any;
  html_content?: string | null;

  duration_label?: string | null;
  last_updated_at?: string | null;
  sort_order?: number | null;
};

export type HelpTopicDetail = {
  topic_key: string;
  topic_label: string;
  route?: string | null;
  path: string[];

  overview?: string | null;
  steps?: string[] | null;
  related_links?:
    | Array<{
        label: string;
        href?: string | null;
      }>
    | null;

  documents: HelpTopicAssetRow[];
  videos: HelpTopicAssetRow[];
};

export type SupportChannelRow = {
  channel_uuid: string;
  channel_type: "email" | "phone" | "whatsapp" | "other";
  label: string;
  value: string;
  notes?: string | null;
  sort_order?: number | null;
};

export type HelpFeedbackPayload = {
  type: HelpFeedbackType;
  mode: HelpFeedbackMode;

  topic_key?: string | null;
  topic_route?: string | null;
  topic_label?: string | null;
  topic_path?: string[] | null;

  subject: string;
  details: string;
  email?: string | null;
  priority?: HelpPriority | null;
};

export type HelpFeedbackSubmitResponse = {
  feedback_uuid: string;
  ref_no?: string | null;
};

export type HelpFeedbackRow = {
  feedback_uuid: string;
  ref_no?: string | null;
  feedback_type: HelpFeedbackType;
  feedback_mode: HelpFeedbackMode;
  priority?: HelpPriority | null;
  status: HelpFeedbackStatus;

  topic_key?: string | null;
  topic_route?: string | null;
  topic_label?: string | null;
  topic_path?: string[] | null;

  subject: string;
  details: string;
  requester_email?: string | null;

  module_key?: string | null;

  assigned_to?: number | null;
  assigned_to_name?: string | null;
  assigned_team?: string | null;

  resolution_notes?: string | null;
  first_response_at?: string | null;
  resolved_at?: string | null;
  closed_at?: string | null;

  created_by?: number | null;
  created_by_name?: string | null;
  created_at: string;
  updated_by?: number | null;
  updated_by_name?: string | null;
  updated_at: string;

  files?: HelpFeedbackFileRow[];
};

export type HelpFeedbackFileRow = {
  feedback_file_uuid: string;
  feedback_uuid: string;
  file_name: string;
  original_file_name: string;
  file_ext?: string | null;
  mime_type?: string | null;
  file_size_bytes?: number | null;
  file_path: string;
  file_url?: string | null;
  sort_order?: number | null;
  uploaded_at?: string | null;
  uploaded_by?: number | null;
};

export type HelpFeedbackActivityRow = {
  activity_uuid: string;
  feedback_uuid: string;
  activity_type: string;
  title: string;
  remarks?: string | null;
  old_status?: string | null;
  new_status?: string | null;
  old_assigned_to?: number | null;
  new_assigned_to?: number | null;
  activity_by?: number | null;
  activity_by_name?: string | null;
  activity_dt: string;
};