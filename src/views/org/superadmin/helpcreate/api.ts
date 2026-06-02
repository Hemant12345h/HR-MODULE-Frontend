// src\views\org\superadmin\helpcontent\api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type {
  HelpActivityRow,
  HelpCounts,
  HelpDocDetail,
  HelpDocRow,
  HelpDocUpsertPayload,
  HelpListEntity,
  HelpTopicRow,
  HelpVideoDetail,
  HelpVideoRow,
  HelpVideoUpsertPayload,
} from "./types";

const API = "/help/content";

function toParams(obj: Record<string, any>) {
  const out: Record<string, any> = {};
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (typeof v === "string" && !v.trim()) return;
    out[k] = v;
  });
  return out;
}



export async function listTopics(q?: string): Promise<HelpTopicRow[]> {
  try {
    const res = await reactHttp.get(`${API}/topics`, { params: toParams({ q }) });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      menu_code: String(x.menu_code || ""),
      module_key: String(x.module_key || ""),
      module_label: String(x.module_label || ""),
      topic_label: String(x.topic_label || ""),
      route: x.route ?? null,
      main_menu: x.main_menu ?? null,
      menu_group: x.menu_group ?? null,
    }));
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}



export async function listDocuments(opts: {
  status?: string;
  menu_code?: string;
  q?: string;
}): Promise<HelpDocRow[]> {
  try {
    const res = await reactHttp.get(`${API}/documents`, { params: toParams(opts) });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      help_doc_uuid: String(x.help_doc_uuid || ""),
      menu_code: String(x.menu_code || ""),
      title: String(x.title || ""),
      subtitle: String(x.subtitle || ""),
      status: String(x.status || "draft") as any,
      version_no: x.version_no ?? null,
      parent_id: x.parent_id ?? null,
      last_id: x.last_id ?? null,
      is_latest: !!x.is_latest,
      created_dt: String(x.created_dt || ""),
      updated_dt: String(x.updated_dt || ""),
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
      status: String(x.status || "draft") as any,
      version_no: x.version_no ?? null,
      parent_id: x.parent_id ?? null,
      last_id: x.last_id ?? null,
      is_latest: !!x.is_latest,
      created_dt: String(x.created_dt || ""),
      updated_dt: String(x.updated_dt || ""),
      created_by_name: String(x.created_by_name || ""),
      payload_kind: "lexical",
      payload_text: String(x.payload_text || ""),
      approved_dt: x.approved_dt ?? null,
      updated_by_name: x.updated_by_name ?? null,
      is_under_renewal: !!x.is_under_renewal,
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function createDocument(payload: HelpDocUpsertPayload): Promise<{ help_doc_uuid: string }> {
  try {
    const res = await reactHttp.post(`${API}/documents`, payload);
    const data = unwrapNode<{ data: { help_doc_uuid: string } }>(res as any)?.data;
    return { help_doc_uuid: String(data?.help_doc_uuid || "") };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function updateDocument(help_doc_uuid: string, payload: HelpDocUpsertPayload): Promise<void> {
  try {
    await reactHttp.put(`${API}/documents/${help_doc_uuid}`, payload);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function renewDocument(help_doc_uuid: string, payload: HelpDocUpsertPayload): Promise<{ help_doc_uuid: string }> {
  try {
    const res = await reactHttp.post(`${API}/documents/${help_doc_uuid}/renew`, payload);
    const data = unwrapNode<{ data: { help_doc_uuid: string } }>(res as any)?.data;
    return { help_doc_uuid: String(data?.help_doc_uuid || "") };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function renewUpdateDocument(help_doc_uuid: string, payload: HelpDocUpsertPayload): Promise<void> {
  try {
    await reactHttp.put(`${API}/documents/${help_doc_uuid}/renew`, payload);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listVideos(opts: {
  status?: string;
  menu_code?: string;
  q?: string;
}): Promise<HelpVideoRow[]> {
  try {
    const res = await reactHttp.get(`${API}/videos`, { params: toParams(opts) });
    const items = unwrapNode<{ items: any[] }>(res as any)?.items || [];
    return items.map((x: any) => ({
      help_video_uuid: String(x.help_video_uuid || ""),
      menu_code: String(x.menu_code || ""),
      title: String(x.title || ""),
      subtitle: String(x.subtitle || ""),
      description: String(x.description || ""),
      video_source_type: String(x.video_source_type || "upload") as any,
      file_url: x.file_url ?? null,
      embed_url: x.embed_url ?? null,
      thumbnail_url: x.thumbnail_url ?? null,
      duration_sec: x.duration_sec ?? null,
      sort_order: x.sort_order ?? null,
      status: String(x.status || "draft") as any,
      version_no: x.version_no ?? null,
      parent_id: x.parent_id ?? null,
      last_id: x.last_id ?? null,
      is_latest: !!x.is_latest,
      created_dt: String(x.created_dt || ""),
      updated_dt: String(x.updated_dt || ""),
      created_by_name: String(x.created_by_name || ""),
    }));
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
      status: String(x.status || "draft") as any,
      version_no: x.version_no ?? null,
      parent_id: x.parent_id ?? null,
      last_id: x.last_id ?? null,
      is_latest: !!x.is_latest,
      is_under_renewal: !!x.is_under_renewal,
      created_dt: String(x.created_dt || ""),
      updated_dt: String(x.updated_dt || ""),
      created_by_name: String(x.created_by_name || ""),
      approved_dt: x.approved_dt ?? null,
      updated_by_name: x.updated_by_name ?? null,
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function createVideo(payload: FormData): Promise<{ help_video_uuid: string; file_url?: string | null }> {
  try {
    const res = await reactHttp.post(`${API}/videos`, payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const data = unwrapNode<{ data: any }>(res as any)?.data || {};
    return {
      help_video_uuid: String(data.help_video_uuid || ""),
      file_url: data.file_url ?? null,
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

export async function renewVideo(help_video_uuid: string, payload: FormData): Promise<{ help_video_uuid: string; file_url?: string | null }> {
  try {
    const res = await reactHttp.post(`${API}/videos/${help_video_uuid}/renew`, payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const data = unwrapNode<{ data: any }>(res as any)?.data || {};
    return {
      help_video_uuid: String(data.help_video_uuid || ""),
      file_url: data.file_url ?? null,
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function renewUpdateVideo(help_video_uuid: string, payload: FormData): Promise<void> {
  try {
    await reactHttp.put(`${API}/videos/${help_video_uuid}/renew`, payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function getCounts(kind: HelpListEntity, opts: { menu_code?: string; q?: string }): Promise<HelpCounts> {
  try {
    const res = await reactHttp.get(`${API}/${kind === "document" ? "documents" : "videos"}/counts`, {
      params: toParams(opts),
    });
    const c = unwrapNode<{ counts: any }>(res as any)?.counts || {};
    return {
      draft: Number(c.draft ?? 0),
      submitted: Number(c.submitted ?? 0),
      approved: Number(c.approved ?? 0),
      rejected: Number(c.rejected ?? 0),
      reverted: Number(c.reverted ?? 0),
    };
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function listActivity(opts: {
  entity?: HelpListEntity;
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