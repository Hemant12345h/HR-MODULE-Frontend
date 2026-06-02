import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import { http, unwrap, apiErrMsg } from "@/api/http";

import type {
  HelpFeedbackPayload,
  HelpFeedbackSubmitResponse,
  HelpTopicDetail,
  HelpTopicAssetRow,
  SupportChannelRow,
  HelpFeedbackRow,
  HelpFeedbackActivityRow,
} from "./types";

const HELP_API = "/help";
const FILES_BASE_URL = String(import.meta.env.VITE_FILES_BASE_URL || "")
  .trim()
  .replace(/\/+$/, "");

function toParams(obj: Record<string, any>) {
  const out: Record<string, any> = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (typeof v === "string" && !v.trim()) return;
    if (Array.isArray(v) && !v.length) return;
    out[k] = v;
  });
  return out;
}

function withFilesBase(v?: string | null) {
  const s = String(v || "").trim();
  if (!s) return null;
  if (/^(https?:)?\/\//i.test(s)) return s;
  if (s.startsWith("blob:") || s.startsWith("data:")) return s;
  if (!FILES_BASE_URL) return s;
  return `${FILES_BASE_URL}/${s.replace(/^\/+/, "")}`;
}

function mapAsset(x: any): HelpTopicAssetRow {
  return {
    asset_uuid: String(x.asset_uuid || x.uuid || ""),
    topic_key: String(x.topic_key || ""),
    kind: (String(x.kind || "document") as "document" | "video") || "document",

    title: String(x.title || ""),
    subtitle: x.subtitle ?? null,
    description: x.description ?? null,

    thumbnail_url: withFilesBase(x.thumbnail_url),
    file_url: x.file_url ?? null, // keep raw relative path, do NOT convert to public URL
    embed_url: x.embed_url ?? null,

    lexical_json: x.lexical_json ?? null,
    html_content: x.html_content ?? null,

    duration_label: x.duration_label ?? null,
    last_updated_at: x.last_updated_at ?? null,
    sort_order: x.sort_order ?? null,
  };
}

function mapFeedback(x: any): HelpFeedbackRow {
  return {
    feedback_uuid: String(x.feedback_uuid || ""),
    ref_no: x.ref_no ?? null,
    feedback_type: x.feedback_type ?? "feedback",
    feedback_mode: x.feedback_mode ?? "general",
    priority: x.priority ?? null,
    status: x.status ?? "open",

    topic_key: x.topic_key ?? null,
    topic_route: x.topic_route ?? null,
    topic_label: x.topic_label ?? null,
    topic_path: Array.isArray(x.topic_path) ? x.topic_path.map(String) : [],

    subject: x.subject ?? "",
    details: x.details ?? "",
    requester_email: x.requester_email ?? null,

    module_key: x.module_key ?? null,

    assigned_to: x.assigned_to ?? null,
    assigned_to_name: x.assigned_to_name ?? null,
    assigned_team: x.assigned_team ?? null,

    resolution_notes: x.resolution_notes ?? null,
    first_response_at: x.first_response_at ?? null,
    resolved_at: x.resolved_at ?? null,
    closed_at: x.closed_at ?? null,

    created_by: x.created_by ?? null,
    created_by_name: x.created_by_name ?? null,
    created_at: x.created_at ?? "",
    updated_by: x.updated_by ?? null,
    updated_by_name: x.updated_by_name ?? null,
    updated_at: x.updated_at ?? "",

    files: Array.isArray(x.files)
      ? x.files.map((f: any) => ({
          feedback_file_uuid: String(f.feedback_file_uuid || ""),
          feedback_uuid: String(f.feedback_uuid || ""),
          file_name: String(f.file_name || ""),
          original_file_name: String(f.original_file_name || ""),
          file_ext: f.file_ext ?? null,
          mime_type: f.mime_type ?? null,
          file_size_bytes: f.file_size_bytes ?? null,
          file_path: String(f.file_path || ""),
          file_url: withFilesBase(f.file_url || f.file_path),
          sort_order: f.sort_order ?? null,
          uploaded_at: f.uploaded_at ?? null,
          uploaded_by: f.uploaded_by ?? null,
        }))
      : [],
  };
}

function mapActivity(x: any): HelpFeedbackActivityRow {
  return {
    activity_uuid: String(x.activity_uuid || ""),
    feedback_uuid: String(x.feedback_uuid || ""),
    activity_type: String(x.activity_type || ""),
    title: String(x.title || ""),
    remarks: x.remarks ?? null,
    old_status: x.old_status ?? null,
    new_status: x.new_status ?? null,
    old_assigned_to: x.old_assigned_to ?? null,
    new_assigned_to: x.new_assigned_to ?? null,
    activity_by: x.activity_by ?? null,
    activity_by_name: x.activity_by_name ?? null,
    activity_dt: x.activity_dt ?? "",
  };
}

export async function getHelpTopicDetail(opts: {
  topic_key?: string;
  route?: string;
}): Promise<HelpTopicDetail> {
  try {
    const res = await reactHttp.get(`${HELP_API}/topic`, {
      params: toParams(opts),
    });

    const data = unwrapNode<{ data: any }>(res as any)?.data || {};

    // console.log("getHelpTopicDetail : " , data )

    return {
      topic_key: String(data.topic_key || opts.topic_key || opts.route || ""),
      topic_label: String(data.topic_label || ""),
      route: data.route ?? opts.route ?? null,
      path: Array.isArray(data.path) ? data.path.map(String) : [],

      overview: data.overview ?? null,
      steps: Array.isArray(data.steps) ? data.steps.map(String) : [],
      related_links: Array.isArray(data.related_links)
        ? data.related_links.map((x: any) => ({
            label: String(x.label || ""),
            href: x.href ?? null,
          }))
        : [],

      documents: Array.isArray(data.documents) ? data.documents.map(mapAsset) : [],
      videos: Array.isArray(data.videos) ? data.videos.map(mapAsset) : [],
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listSupportChannels(): Promise<SupportChannelRow[]> {
  try {
    const res = await reactHttp.get(`${HELP_API}/support/channels`);
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      channel_uuid: String(x.channel_uuid || x.uuid || ""),
      channel_type:
        (String(x.channel_type || "other") as
          | "email"
          | "phone"
          | "whatsapp"
          | "other") || "other",
      label: String(x.label || ""),
      value: String(x.value || ""),
      notes: x.notes ?? null,
      sort_order: x.sort_order ?? null,
    }));
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function submitHelpFeedback(
  payload: HelpFeedbackPayload,
  files?: File[]
): Promise<HelpFeedbackSubmitResponse> {
  try {
    const fd = new FormData();

    Object.entries(payload || {}).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      fd.append(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
    });

    (files || []).forEach((file) => {
      fd.append("attachments", file);
    });

    const res = await reactHttp.post(`${HELP_API}/feedback`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const data =
      unwrapNode<{ data: HelpFeedbackSubmitResponse }>(res as any)?.data || {};

    return {
      feedback_uuid: String(data.feedback_uuid || ""),
      ref_no: data.ref_no ?? null,
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listMyHelpFeedback(opts?: {
  status?: string | null;
  q?: string | null;
  limit?: number;
}): Promise<HelpFeedbackRow[]> {
  try {
    const res = await reactHttp.get(`${HELP_API}/feedback/my`, {
      params: toParams(opts || {}),
    });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map(mapFeedback);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function getMyHelpFeedback(
  feedbackUuid: string
): Promise<HelpFeedbackRow> {
  try {
    const res = await reactHttp.get(`${HELP_API}/feedback/my/${feedbackUuid}`);
    const data = unwrapNode<{ data: any }>(res as any)?.data || {};
    return mapFeedback(data);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listMyHelpFeedbackActivity(
  feedbackUuid: string
): Promise<HelpFeedbackActivityRow[]> {
  try {
    const res = await reactHttp.get(`${HELP_API}/feedback/my/activity`, {
      params: { feedback_uuid: feedbackUuid },
    });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map(mapActivity);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function addMyHelpFeedbackComment(
  feedbackUuid: string,
  remarks: string
): Promise<void> {
  try {
    await reactHttp.post(`${HELP_API}/feedback/${feedbackUuid}/comment`, {
      remarks,
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function closeMyHelpFeedback(
  feedbackUuid: string,
  payload?: { remarks?: string | null; resolution_notes?: string | null }
): Promise<void> {
  try {
    await reactHttp.put(`${HELP_API}/feedback/${feedbackUuid}/close`, payload || {});
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function reopenMyHelpFeedback(
  feedbackUuid: string,
  payload?: { remarks?: string | null }
): Promise<void> {
  try {
    await reactHttp.put(`${HELP_API}/feedback/${feedbackUuid}/reopen`, payload || {});
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}


export async function getSignedHelpVideoUrl(
  path: string,
  ttl = 300
): Promise<string> {
  try {
    const res = await http.get("/mfiles/help-video/signed", {
      params: {
        path: String(path || "").trim(),
        ttl,
      },
    });

    const data = unwrap<{ url: string; exp: number }>(res as any);

    if (!String(data?.url || "").trim()) {
      throw new Error("Signed video url not received");
    }

    return String(data.url);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}