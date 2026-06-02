// src/views/profile/myprofile/update-myprofile.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppTheme } from "@/hooks/useAppTheme";

import LoaderCentered from "@/compos/other/LoaderCentered";
import SmartImagePicker from "@/compos/other/SmartImagePicker";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { http, unwrap, apiErrMsg } from "@/api/http";

/* ---------------- types ---------------- */

type UserView = {
  user_id: number;
  uid?: string | null;
  email?: string | null;
  display_name?: string | null;
};

type UserDetailsView = {
  photo_path?: string | null;

  first_name?: string | null;
  last_name?: string | null;

  phone?: string | null;
  phone_alt?: string | null;

  dob?: string | null;

  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;

  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;

  gender?: string | null;
  emergency_contact_relation?: string | null;

  notes?: string | null;
};

type ProfileUpdateReq = {
  first_name: string | null;
  last_name: string | null;

  phone: string | null;
  phone_alt: string | null;

  dob: string | null;

  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;

  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;

  gender_uuid: string | null;
  emergency_relation_uuid: string | null;

  notes: string | null;
};

type PhotoUploadResp = { photo_path: string | null; photo_file_id?: string };

type Opt = { label: string; value: string };

type MenuModule = {
  id: number;
  module_key: string;
  label: string;
  description: string;
  seq: number;
  active: boolean;
};

type GetProfileResp = {
  user: UserView;
  details: UserDetailsView;

  // ✅ now means: "tenant modules activated"
  has_modules?: boolean;

  // ✅ only for tenant root-admin when no modules are activated yet
  available_modules?: MenuModule[];

  // ✅ for tenant root-admin when modules are activated
  requested_modules?: MenuModule[];

  // ✅ if true => selection is locked (no updates allowed)
  requested_modules_locked?: boolean;
};

type RequestModulesReq = { module_keys: string[] };
type SimpleMsgResp = { message: string };

/* ---------------- config ---------------- */

const API_PREFIX = "/profile";

const GENDER_OPTS: Opt[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
];

const RELATION_OPTS: Opt[] = [
  { label: "Parent", value: "parent" },
  { label: "Spouse", value: "spouse" },
  { label: "Sibling", value: "sibling" },
  { label: "Son", value: "son" },
  { label: "Daughter", value: "daughter" },
  { label: "Friend", value: "friend" },
  { label: "Other", value: "other" },
];

/* ---------------- APIs ---------------- */

async function getProfile(): Promise<GetProfileResp> {
  const res = await http.get(API_PREFIX);
  const out = unwrap<any>(res as any);
  const d = out?.data ?? out ?? {};

  return {
    user: (d.user || null) as UserView,
    details: (d.details || {}) as UserDetailsView,

    has_modules: !!d.has_modules,

    available_modules: (d.available_modules || []) as MenuModule[],

    requested_modules: (d.requested_modules || []) as MenuModule[],
    requested_modules_locked: !!d.requested_modules_locked,
  };
}

async function updateProfile(payload: ProfileUpdateReq): Promise<void> {
  const res = await http.put(API_PREFIX, payload);
  unwrap<any>(res as any);
}

async function uploadProfilePhoto(file: File): Promise<PhotoUploadResp> {
  const fd = new FormData();
  fd.append("file", file);

  const res = await http.post(`${API_PREFIX}/photo`, fd);
  const out = unwrap<any>(res as any);

  const d = out?.data ?? out ?? {};
  const photoPath = d?.details?.photo_path ?? null;
  const photoFile = d?.details?.photo_file_id || undefined;

  return { photo_path: photoPath, photo_file_id: photoFile };
}

// ✅ now used by tenant root-admin to activate modules (one-time)
async function requestModules(payload: RequestModulesReq): Promise<SimpleMsgResp> {
  const res = await http.post(`${API_PREFIX}/request-modules`, payload);
  const out = unwrap<any>(res as any);

  const d = out?.data ?? out ?? {};
  return { message: String(d?.message || "") };
}

/* ---------------- helpers ---------------- */

function pickStr(v: any) {
  const s = String(v ?? "").trim();
  return s ? s : "";
}
function toTrimOrNull(v: any) {
  const s = pickStr(v);
  return s ? s : null;
}
function ymdFromDate(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function toYmdOrNull(v: any) {
  if (v == null) return null;
  if (v instanceof Date && !Number.isNaN(v.getTime())) return ymdFromDate(v);
  const s = String(v).trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return ymdFromDate(d);
  return null;
}
function inOpts(v: string, opts: Opt[]) {
  const vv = String(v || "").trim();
  return !!vv && opts.some((o) => o.value === vv);
}
function defaultOrValue(v: any, opts: Opt[]) {
  const s = pickStr(v);
  if (s && inOpts(s, opts)) return s;
  return opts[0]?.value || "";
}

// ✅ join VITE_FILES_BASE_URL
function photoValue(v: any): string | null {
  const s = String(v || "").trim();
  if (!s) return null;
  if (/^(https?:\/\/|data:|blob:)/i.test(s)) return s;

  const base = String(import.meta.env.VITE_FILES_BASE_URL || "").replace(/\/+$/, "");
  const path = s.startsWith("/") ? s : `/${s}`;
  return base ? `${base}${path}` : path;
}

/* ---------------- component ---------------- */

export default function UpdateMyProfile() {
  const { theme } = useAppTheme();
  const nav = useNavigate();
  const reqSeq = useRef(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const [photo, setPhoto] = useState<string | File | null>(null);

  // module activation flow (tenant root-admin only; backend enforces)
  const [hasModules, setHasModules] = useState(false);
  const [availableModules, setAvailableModules] = useState<MenuModule[]>([]);
  const [requestedModules, setRequestedModules] = useState<MenuModule[]>([]);
  const [requestedLocked, setRequestedLocked] = useState(false);

  const [selectedModuleKeys, setSelectedModuleKeys] = useState<string[]>([]);

  const [form, setForm] = useState({
    display_name: "",
    email: "",

    first_name: "",
    last_name: "",
    gender_uuid: GENDER_OPTS[0]?.value || "",

    phone: "",
    phone_alt: "",
    dob: "",

    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    country: "",
    pincode: "",

    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_relation_uuid: RELATION_OPTS[0]?.value || "",

    notes: "",
  });

  const onDynChange = (name: string, value: FieldValue) => {
    setForm((p) => ({ ...p, [name]: (value ?? "") as any }));
  };

  const load = async () => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);

      const out = await getProfile();
      if (seq !== reqSeq.current) return;

      const user = out?.user || null;
      const d = out?.details || {};

      setPhoto(photoValue(d.photo_path));

      setForm({
        display_name: String(user?.display_name || ""),
        email: String(user?.email || ""),

        first_name: d.first_name ?? "",
        last_name: d.last_name ?? "",
        gender_uuid: defaultOrValue(d.gender, GENDER_OPTS),

        phone: d.phone ?? "",
        phone_alt: d.phone_alt ?? "",
        dob: d.dob ?? "",

        address_line1: d.address_line1 ?? "",
        address_line2: d.address_line2 ?? "",
        city: d.city ?? "",
        state: d.state ?? "",
        country: d.country ?? "",
        pincode: d.pincode ?? "",

        emergency_contact_name: d.emergency_contact_name ?? "",
        emergency_contact_phone: d.emergency_contact_phone ?? "",
        emergency_relation_uuid: defaultOrValue(d.emergency_contact_relation, RELATION_OPTS),

        notes: d.notes ?? "",
      });

      setHasModules(!!out?.has_modules);

      const reqMods = (out?.requested_modules || [])
        .slice()
        .sort((a, b) => (a.seq || 0) - (b.seq || 0));
      setRequestedModules(reqMods);
      setRequestedLocked(!!out?.requested_modules_locked);

      const mods = (out?.available_modules || [])
        .slice()
        .sort((a, b) => (a.seq || 0) - (b.seq || 0));
      setAvailableModules(mods);

      // reset selection when server provides request/locked state
      setSelectedModuleKeys([]);
    } catch (e: any) {
      toast.error(apiErrMsg(e) || "Failed to load profile.");
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildPayload = (): ProfileUpdateReq => ({
    first_name: toTrimOrNull(form.first_name),
    last_name: toTrimOrNull(form.last_name),

    phone: toTrimOrNull(form.phone),
    phone_alt: toTrimOrNull(form.phone_alt),

    dob: toYmdOrNull(form.dob),

    address_line1: toTrimOrNull(form.address_line1),
    address_line2: toTrimOrNull(form.address_line2),
    city: toTrimOrNull(form.city),
    state: toTrimOrNull(form.state),
    country: toTrimOrNull(form.country),
    pincode: toTrimOrNull(form.pincode),

    emergency_contact_name: toTrimOrNull(form.emergency_contact_name),
    emergency_contact_phone: toTrimOrNull(form.emergency_contact_phone),

    gender_uuid: toTrimOrNull(form.gender_uuid),
    emergency_relation_uuid: toTrimOrNull(form.emergency_relation_uuid),

    notes: toTrimOrNull(form.notes),
  });

  const save = async () => {
    if (!pickStr(form.gender_uuid)) return toast.error("Please select Gender");
    if (!pickStr(form.emergency_relation_uuid)) return toast.error("Please select Relation");

    try {
      setSaving(true);

      await updateProfile(buildPayload());

      if (photo instanceof File) {
        const up = await uploadProfilePhoto(photo as File);
        setPhoto(photoValue(up.photo_path));
      }

      toast.success("Profile updated.");
      await load();
    } catch (e: any) {
      toast.error(apiErrMsg(e) || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const toggleModule = (k: string) => {
    const key = String(k || "").trim();
    if (!key) return;
    setSelectedModuleKeys((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key],
    );
  };

  const submitModuleRequest = async () => {
    // only when backend sent available_modules (tenant root-admin + not activated yet)
    if (requestedLocked) return toast.info("Module selection is locked.");
    if (availableModules.length === 0) return;
    if (selectedModuleKeys.length === 0) return toast.error("Select at least one module");

    try {
      setRequesting(true);
      const r = await requestModules({ module_keys: selectedModuleKeys });
      toast.success(r.message || "Modules updated.");
      await load();
    } catch (e: any) {
      toast.error(apiErrMsg(e) || "Request failed.");
    } finally {
      setRequesting(false);
    }
  };

  const fields: DynamicField[] = useMemo(() => {
    const ro = saving;

    return [
      { type: "header", name: "h_basic", label: "Basic", headerLevel: "h3" },

      { type: "text", name: "display_name", label: "Display Name", value: form.display_name, readonly: true, col: 6 },
      { type: "email", name: "email", label: "Email", value: form.email, readonly: true, col: 6 },
      { type: "divider", name: "div_1" },

      { type: "text", name: "first_name", label: "First Name", value: form.first_name, placeholder: "First name", readonly: ro, col: 4 },
      { type: "text", name: "last_name", label: "Last Name", value: form.last_name, placeholder: "Last name", readonly: ro, col: 4 },
      { type: "select", name: "gender_uuid", label: "Gender", value: form.gender_uuid, options: GENDER_OPTS, required: true, readonly: ro, col: 4 },

      { type: "text", name: "phone", label: "Phone", value: form.phone, placeholder: "Phone", readonly: ro, col: 4 },
      { type: "text", name: "phone_alt", label: "Alt Phone", value: form.phone_alt, placeholder: "Alt phone", readonly: ro, col: 4 },
      { type: "date", name: "dob", label: "DOB", value: form.dob, readonly: ro, col: 4 },

      { type: "divider", name: "div_2" },
      { type: "header", name: "h_addr", label: "Address", headerLevel: "h3" },

      { type: "text", name: "address_line1", label: "Address Line 1", value: form.address_line1, placeholder: "House / Street / Area", readonly: ro, col: 12 },
      { type: "text", name: "address_line2", label: "Address Line 2", value: form.address_line2, placeholder: "Landmark (optional)", readonly: ro, col: 12 },
      { type: "text", name: "city", label: "City", value: form.city, readonly: ro, col: 4 },
      { type: "text", name: "state", label: "State", value: form.state, readonly: ro, col: 4 },
      { type: "text", name: "country", label: "Country", value: form.country, readonly: ro, col: 4 },
      { type: "text", name: "pincode", label: "Pincode", value: form.pincode, readonly: ro, col: 4 },

      { type: "divider", name: "div_3" },
      { type: "header", name: "h_em", label: "Emergency Contact", headerLevel: "h3" },

      { type: "text", name: "emergency_contact_name", label: "Name", value: form.emergency_contact_name, readonly: ro, col: 6 },
      { type: "text", name: "emergency_contact_phone", label: "Phone", value: form.emergency_contact_phone, readonly: ro, col: 3 },
      { type: "select", name: "emergency_relation_uuid", label: "Relation", value: form.emergency_relation_uuid, options: RELATION_OPTS, required: true, readonly: ro, col: 3 },

      { type: "divider", name: "div_4" },

      { type: "textarea", name: "notes", label: "Notes", value: form.notes, placeholder: "Any notes…", readonly: ro, col: 12 },
    ];
  }, [form, saving]);

  // ✅ module UI rules
  const showActivatedModules = requestedModules.length > 0; // backend sends only for tenant root-admin
  const canPickModules = !requestedLocked && requestedModules.length === 0 && availableModules.length > 0;

  return (
    <div className="w-full h-full overflow-auto border bg-[hsl(var(--background))] flex flex-col" data-theme={theme}>
      {loading || saving || requesting ? <LoaderCentered /> : null}

      <Card className="p-5 md:p-6 border-none rounded-none">
        {/* ✅ banner when modules are activated (locked) */}
        {showActivatedModules ? (
          <div className="mb-4 border rounded-md p-3 bg-muted/40">
            <div className="text-sm font-semibold">
              Tenant modules are activated.
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Module selection is locked and cannot be changed.
            </div>
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-semibold leading-tight">My Profile</div>
            <div className="text-sm text-muted-foreground">Update your personal information.</div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-none btn-pressable"
              onClick={() => nav(-1)}
              disabled={saving || requesting}
            >
              Back
            </Button>

            <Button className="rounded-none btn-pressable" onClick={save} disabled={saving || requesting}>
              {saving ? "Saving…" : "Save"}
            </Button>

            {/* ✅ Only show when backend allows module picking */}
            {canPickModules ? (
              <Button
                variant="secondary"
                className="rounded-none btn-pressable"
                onClick={submitModuleRequest}
                disabled={requesting || saving || selectedModuleKeys.length === 0}
              >
                {requesting ? "Submitting…" : "Activate Modules"}
              </Button>
            ) : null}
          </div>
        </div>

        <Separator className="my-4 opacity-40" />

        <SmartImagePicker
          label="Profile Photo"
          value={photo}
          max={1}
          disabled={saving || requesting}
          onChange={(imgs) => setPhoto((imgs?.[0] as any) || null)}
        />

        <Separator className="my-4 opacity-40" />

        <DynamicForm fields={fields} layout={12} onChange={onDynChange} />

        {/* ✅ Activated modules (tenant root-admin only) */}
        {showActivatedModules ? (
          <>
            <Separator className="my-4 opacity-40" />

            <div className="space-y-2">
              <div className="text-base font-semibold">Activated Modules</div>
              <div className="text-sm text-muted-foreground">
                These are the modules activated for your tenant.
              </div>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                {requestedModules.map((m) => (
                  <div key={m.module_key} className="border rounded-md p-3">
                    <div className="text-sm font-medium">
                      {m.label} <span className="text-xs text-muted-foreground">({m.module_key})</span>
                    </div>
                    {m.description ? (
                      <div className="text-xs text-muted-foreground mt-1">{m.description}</div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {/* ✅ Module picker (tenant root-admin only, one-time) */}
        {canPickModules ? (
          <>
            <Separator className="my-4 opacity-40" />

            <div className="space-y-2">
              <div className="text-base font-semibold">Activate Tenant Modules</div>
              <div className="text-sm text-muted-foreground">
                Select modules and activate. Once activated, you cannot change the selection.
              </div>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                {availableModules.map((m) => {
                  const checked = selectedModuleKeys.includes(m.module_key);
                  return (
                    <button
                      key={m.module_key}
                      type="button"
                      className="text-left flex items-start gap-3 border rounded-md p-3 hover:bg-muted/40 transition"
                      onClick={() => toggleModule(m.module_key)}
                      disabled={requesting || saving}
                    >
                      <div className="mt-0.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          readOnly
                          className="h-4 w-4"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">
                          {m.label} <span className="text-xs text-muted-foreground">({m.module_key})</span>
                        </div>
                        {m.description ? (
                          <div className="text-xs text-muted-foreground mt-1">{m.description}</div>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-muted-foreground">After activation, ops/admin cannot change the selection.</div>
            </div>
          </>
        ) : null}
      </Card>
    </div>
  );
}