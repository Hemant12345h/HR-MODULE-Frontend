import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  HelpActivityRow,
  HelpDocDetail,
  HelpDocUpsertPayload,
  HelpVideoDetail,
  SubmittedDocRow,
  SubmittedVideoRow,
} from "./types";

const API = "/help/content";
const APPROVAL_API = "/help/content/approval";

function toParams(obj: Record<string, any>) {
  const out: Record<string, any> = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (typeof v === "string" && !v.trim()) return;
    out[k] = v;
  });
  return out;
}

export async function listSubmittedDocuments(opts?: {
  q?: string;
  menu_code?: string;
}): Promise<SubmittedDocRow[]> {
  try {
    const res = await reactHttp.get(`${APPROVAL_API}/documents/submitted`, {
      params: toParams(opts || {}),
    });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      help_doc_uuid: String(x.help_doc_uuid || ""),
      menu_code: String(x.menu_code || ""),
      title: String(x.title || ""),
      subtitle: String(x.subtitle || ""),
      status: "submitted",
      version_no: x.version_no ?? null,
      created_dt: String(x.created_dt || ""),
      created_by_name: String(x.created_by_name || ""),
    }));
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listSubmittedVideos(opts?: {
  q?: string;
  menu_code?: string;
}): Promise<SubmittedVideoRow[]> {
  try {
    const res = await reactHttp.get(`${APPROVAL_API}/videos/submitted`, {
      params: toParams(opts || {}),
    });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      help_video_uuid: String(x.help_video_uuid || ""),
      menu_code: String(x.menu_code || ""),
      title: String(x.title || ""),
      subtitle: String(x.subtitle || ""),
      status: "submitted",
      version_no: x.version_no ?? null,
      video_source_type: String(x.video_source_type || "upload") as any,
      created_dt: String(x.created_dt || ""),
      created_by_name: String(x.created_by_name || ""),
    }));
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function getDocument(help_doc_uuid: string): Promise<HelpDocDetail> {
  try {
    const res = await reactHttp.get(`${API}/documents/${help_doc_uuid}`);
    const x = unwrapNode<{ data: any }>(res as any)?.data || {};
    return {
      help_doc_uuid: String(x.help_doc_uuid || ""),
      menu_code: String(x.menu_code || ""),
      title: String(x.title || ""),
      subtitle: String(x.subtitle || ""),
      payload_kind: "lexical",
      payload_text: String(x.payload_text || ""),
      status: String(x.status || "draft"),
      version_no: x.version_no ?? null,
      parent_id: x.parent_id ?? null,
      last_id: x.last_id ?? null,
      is_latest: !!x.is_latest,
      is_under_renewal: !!x.is_under_renewal,
      approved_dt: x.approved_dt ?? null,
      created_dt: String(x.created_dt || ""),
      updated_dt: String(x.updated_dt || ""),
      created_by_name: String(x.created_by_name || ""),
      updated_by_name: x.updated_by_name ?? null,
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function updateDocument(
  help_doc_uuid: string,
  payload: HelpDocUpsertPayload
): Promise<void> {
  try {
    await reactHttp.put(`${API}/documents/${help_doc_uuid}`, payload);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function approveDocument(help_doc_uuid: string): Promise<void> {
  try {
    await reactHttp.put(`${APPROVAL_API}/documents/${help_doc_uuid}/approve`);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function rejectDocument(help_doc_uuid: string, remarks: string): Promise<void> {
  try {
    await reactHttp.post(`${APPROVAL_API}/documents/${help_doc_uuid}/reject`, {
      remarks,
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function revertDocument(help_doc_uuid: string, remarks: string): Promise<void> {
  try {
    await reactHttp.post(`${APPROVAL_API}/documents/${help_doc_uuid}/revert`, {
      remarks,
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function getVideo(help_video_uuid: string): Promise<HelpVideoDetail> {
  try {
    const res = await reactHttp.get(`${API}/videos/${help_video_uuid}`);
    const x = unwrapNode<{ data: any }>(res as any)?.data || {};
    return {
      help_video_uuid: String(x.help_video_uuid || ""),
      menu_code: String(x.menu_code || ""),
      title: String(x.title || ""),
      subtitle: String(x.subtitle || ""),
      description: String(x.description || ""),
      video_source_type: String(x.video_source_type || "upload") as any,
      file_url: x.file_url ?? null,
      embed_url: x.embed_url ?? null,
      thumbnail_url: x.thumbnail_url ?? null,
      file_name: x.file_name ?? null,
      mime_type: x.mime_type ?? null,
      size_bytes: x.size_bytes ?? null,
      duration_sec: x.duration_sec ?? null,
      sort_order: x.sort_order ?? null,
      status: String(x.status || "draft"),
      version_no: x.version_no ?? null,
      parent_id: x.parent_id ?? null,
      last_id: x.last_id ?? null,
      is_latest: !!x.is_latest,
      is_under_renewal: !!x.is_under_renewal,
      approved_dt: x.approved_dt ?? null,
      created_dt: String(x.created_dt || ""),
      updated_dt: String(x.updated_dt || ""),
      created_by_name: String(x.created_by_name || ""),
      updated_by_name: x.updated_by_name ?? null,
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function updateVideo(help_video_uuid: string, payload: FormData): Promise<void> {
  try {
    await reactHttp.put(`${API}/videos/${help_video_uuid}`, payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function approveVideo(help_video_uuid: string): Promise<void> {
  try {
    await reactHttp.put(`${APPROVAL_API}/videos/${help_video_uuid}/approve`);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function rejectVideo(help_video_uuid: string, remarks: string): Promise<void> {
  try {
    await reactHttp.post(`${APPROVAL_API}/videos/${help_video_uuid}/reject`, {
      remarks,
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function revertVideo(help_video_uuid: string, remarks: string): Promise<void> {
  try {
    await reactHttp.post(`${APPROVAL_API}/videos/${help_video_uuid}/revert`, {
      remarks,
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listActivity(opts: {
  entity?: "document" | "video";
  entity_uuid?: string;
  menu_code?: string;
  from?: string;
  to?: string;
  limit?: number;
}): Promise<HelpActivityRow[]> {
  try {
    const res = await reactHttp.get(`${API}/activity`, { params: toParams(opts) });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      activity_id: String(x.log_id || x.activity_id || ""),
      entity_uuid: String(x.entity_uuid || ""),
      activity_title: String(x.action || x.activity_title || "Activity"),
      activity_type: x.action ?? x.activity_type ?? null,
      remarks: x.remarks ?? null,
      username: String(x.actor_name || x.username || "—"),
      activity_dt: String(x.log_dt || x.activity_dt || ""),
      menu_code: x.menu_code ?? null,
      entity: x.entity ?? null,
    }));
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}