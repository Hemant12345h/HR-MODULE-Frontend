// src/views/org/superadmin/formbuilder/formbuilder.api.ts
"use client";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type { FieldRow, FieldUpsert, LookupBundle, TemplateRow, TemplateUpsert } from "./formbuilder.types";

const API_PREFIX = "/org";
const BASE = `${API_PREFIX}/uiforms`;

export const apiErr = (e: any) => apiErrMsg(e);

export async function fetchLookups(): Promise<LookupBundle> {
  const res = await http.get(`${BASE}/lookups`);
  return unwrap<LookupBundle>(res as any);
}

export async function listTemplates(): Promise<TemplateRow[]> {
  const res = await http.get(`${BASE}/templates`);
  return unwrap<TemplateRow[]>(res as any) || [];
}

export async function createTemplate(payload: TemplateUpsert) {
  const res = await http.post(`${BASE}/templates`, payload);
  return unwrap<any>(res as any);
}

export async function saveTemplate(form_uuid: string, payload: TemplateUpsert) {
  const res = await http.put(`${BASE}/templates/${form_uuid}`, payload);
  return unwrap<any>(res as any);
}

export async function deleteTemplate(form_uuid: string) {
  const res = await http.delete(`${BASE}/templates/${form_uuid}`);
  return unwrap<any>(res as any);
}

export async function fetchTemplateFields(form_uuid: string): Promise<FieldRow[]> {
  const res = await http.get(`${BASE}/templates/${form_uuid}/fields`);
  return unwrap<FieldRow[]>(res as any) || [];
}

export async function saveField(payload: FieldUpsert) {
  // upsert by field_uuid
  const res = await http.post(`${BASE}/fields/upsert`, payload);
  return unwrap<any>(res as any);
}
