"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type {
  DynamicField,
  FieldValue,
} from "@/compos/DynamicForms/inputs/types";

import LoaderCentered from "@/compos/other/LoaderCentered";
import SearchInput from "@/compos/other/SearchInput";
import SmartSelect from "@/compos/other/SmartSelect";
import FieldShell from "@/compos/DynamicForms/FieldShell";

import { http, unwrap, apiErrMsg } from "@/api/http";
import type {
  UserDetailsUpsertRequest,
  UserDetailsView,
  UserView,
} from "../users.types";

export const formMeta = {
  title: "User Details",
  subtitle:
    "Update user profile/employment details (does NOT change display name).",
};

const API_PREFIX = "/org";

/* ---------------- small http helpers ---------------- */

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function put<T>(url: string, data?: any) {
  try {
    const res = await http.put(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

async function post<T>(url: string, data?: any, config?: any) {
  try {
    const res = await http.post(url, data, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- APIs ---------------- */

async function getDetails(uid: string): Promise<UserDetailsView | null> {
  return get<UserDetailsView>(
    `${API_PREFIX}/users/${encodeURIComponent(uid)}/details`,
  );
}

async function updateDetails(
  uid: string,
  payload: UserDetailsUpsertRequest,
): Promise<any> {
  return put<any>(
    `${API_PREFIX}/users/${encodeURIComponent(uid)}/details`,
    payload,
  );
}

async function uploadDetailsPhoto(
  uid: string,
  file: File,
): Promise<{ photo_path: string }> {
  const fd = new FormData();
  fd.append("file", file);

  // ✅ do NOT force Content-Type; browser/axios will add boundary
  return post<{ photo_path: string }>(
    `${API_PREFIX}/users/${encodeURIComponent(uid)}/details/photo`,
    fd,
  );
}

async function listUsers(): Promise<UserView[]> {
  return get<UserView[]>(`${API_PREFIX}/users`);
}

/* ---------------- helpers ---------------- */

function toStr(v: any) {
  return String(v ?? "");
}

// ✅ DynamicForm/SmartSelect sometimes returns objects; extract primitive safely
function pickValue(v: any): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean")
    return String(v);
  if (Array.isArray(v)) return pickValue(v[0]);

  if (typeof v === "object") {
    const o: any = v;
    const vv =
      o.value ?? o.id ?? o.uuid ?? o.item_uuid ?? o.itemUuid ?? o.key ?? o.code;
    if (vv != null) return String(vv);
  }
  return "";
}

function toTrimOrNull(v: any) {
  const s = pickValue(v).trim();
  return s ? s : null;
}

function ymdFromDate(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// ✅ accept "YYYY-MM-DD" OR Date OR parseable date string; always output YYYY-MM-DD
function toYmdOrNull(v: any) {
  if (v == null) return null;

  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return ymdFromDate(v);
  }

  const s = String(v).trim();
  if (!s) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) return ymdFromDate(d);

  return null;
}

function toIntOrNull(v: any) {
  const s = pickValue(v).trim();
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function buildPayload(
  form: Record<string, FieldValue>,
): UserDetailsUpsertRequest {
  return {
    first_name: toTrimOrNull(form.first_name),
    last_name: toTrimOrNull(form.last_name),

    phone: toTrimOrNull(form.phone),
    phone_alt: toTrimOrNull(form.phone_alt),

    dob: toYmdOrNull(form.dob),

    employee_code: toTrimOrNull(form.employee_code),
    join_date: toYmdOrNull(form.join_date),

    // ✅ ensure uuid fields are strings (not objects)
    designation_uuid: toTrimOrNull(form.designation_uuid),
    department_uuid: toTrimOrNull(form.department_uuid),
    location_uuid: toTrimOrNull(form.location_uuid),
    cost_center_uuid: toTrimOrNull(form.cost_center_uuid),

    reporting_user_id: toIntOrNull(form.reporting_user_id),

    address_line1: toTrimOrNull(form.address_line1),
    address_line2: toTrimOrNull(form.address_line2),
    city: toTrimOrNull(form.city),
    state: toTrimOrNull(form.state),
    country: toTrimOrNull(form.country),
    pincode: toTrimOrNull(form.pincode),

    emergency_contact_name: toTrimOrNull(form.emergency_contact_name),
    emergency_contact_phone: toTrimOrNull(form.emergency_contact_phone),

    // ✅ backend expects these json keys
    gender_uuid: toTrimOrNull(form.gender_uuid),
    emergency_relation_uuid: toTrimOrNull(form.emergency_relation_uuid),

    notes: toTrimOrNull(form.notes),
  };
}

/* ---------------- component ---------------- */

export default function UserDetailsForm({
  user,
  onClose,
  onSaved,
}: {
  user: UserView;
  onClose?: () => void;
  onSaved?: () => void | Promise<void>;
}) {
  const uid = String(user?.uid || "").trim();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const onChange = (name: string, value: FieldValue) =>
    setForm((p) => ({ ...p, [name]: value }));

  // reporting manager options
  const [mgrAll, setMgrAll] = useState<UserView[]>([]);
  const [mgrQ, setMgrQ] = useState("");
  const reqSeq = useRef(0);

  const load = async () => {
    const seq = ++reqSeq.current;
    if (!uid) return;

    try {
      setLoading(true);

      const [d, users] = await Promise.all([
        getDetails(uid).catch(() => null),
        listUsers().catch(() => []),
      ]);

      if (seq !== reqSeq.current) return;

      setMgrAll(Array.isArray(users) ? users : []);

      setForm({
        photo: d?.photo_path || "",

        __display_name: user.display_name ?? "",
        __email: user.email ?? "",

        first_name: d?.first_name ?? "",
        last_name: d?.last_name ?? "",

        phone: d?.phone ?? "",
        phone_alt: d?.phone_alt ?? "",

        dob: d?.dob ?? "",

        employee_code: d?.employee_code ?? "",
        join_date: d?.join_date ?? "",

        designation_uuid: d?.designation_uuid ?? "",
        department_uuid: d?.department_uuid ?? "",
        location_uuid: d?.location_uuid ?? "",
        cost_center_uuid: d?.cost_center_uuid ?? "",

        reporting_user_id: d?.reporting_user_id
          ? String(d.reporting_user_id)
          : "",

        address_line1: d?.address_line1 ?? "",
        address_line2: d?.address_line2 ?? "",
        city: d?.city ?? "",
        state: d?.state ?? "",
        country: d?.country ?? "",
        pincode: d?.pincode ?? "",

        emergency_contact_name: d?.emergency_contact_name ?? "",
        emergency_contact_phone: d?.emergency_contact_phone ?? "",

        // ✅ correct keys from backend
        gender_uuid: d?.gender_uuid ?? "",
        emergency_relation_uuid: d?.emergency_relation_uuid ?? "",

        notes: d?.notes ?? "",
      });
    } catch (e: any) {
      toast.error(e?.message || "Failed to load user details.");
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const DD = {
    designation: "org.designations",
    department: "org.departments",
    location: "org.locations",
    costCenter: "org.cost_centers",

    // ✅ from your master keys list
    genders: "genders",
    emergencyRelations: "emergency_relations",
  };

  const mgrOptions = useMemo(() => {
    const q = mgrQ.trim().toLowerCase();
    const list = (mgrAll || [])
      .filter((u) => Number(u.user_id) !== Number(user.user_id)) // no self
      .filter((u) => {
        if (!q) return true;
        const hay = [u.email, u.display_name, String(u.user_id), u.uid]
          .map((x) => String(x || "").toLowerCase())
          .join(" | ");
        return hay.includes(q);
      })
      .slice(0, 200)
      .map((u) => ({
        label:
          [u.display_name ? `Name: ${u.display_name}` : "", u.email]
            .filter(Boolean)
            .join(" • ") || u.email,
        value: String(u.user_id),
      }));

    return [{ label: "—", value: "" }, ...list];
  }, [mgrAll, mgrQ, user.user_id]);

  const fields = useMemo<DynamicField[]>(
    () => [
      { type: "header", name: "h0", label: "Basic", col: 12 },

      {
        name: "photo",
        label: "Photo",
        type: "image",
        col: 12,
        max: 1,
        value: form.photo ?? "",
      },

      {
        name: "__display_name",
        label: "Display Name (from User)",
        type: "text",
        col: 6,
        value: toStr(form.__display_name),
        readonly: true as any,
      },
      {
        name: "__email",
        label: "Email",
        type: "text",
        col: 6,
        value: user.email || "",
        readonly: true as any,
      },

      {
        name: "first_name",
        label: "First Name",
        type: "text",
        col: 4,
        value: toStr(form.first_name),
      },
      {
        name: "last_name",
        label: "Last Name",
        type: "text",
        col: 4,
        value: toStr(form.last_name),
      },

      // ✅ gender is a dropdown key ("genders") and backend expects gender_uuid
      {
        name: "gender_uuid",
        label: "Gender",
        type: "select",
        col: 4,
        value: toStr(form.gender_uuid),
        dropdownKey: DD.genders,
        dropdownStatus: "active",
      },

      {
        name: "phone",
        label: "Phone",
        type: "text",
        col: 4,
        value: toStr(form.phone),
      },
      {
        name: "phone_alt",
        label: "Alt Phone",
        type: "text",
        col: 4,
        value: toStr(form.phone_alt),
      },
      {
        name: "dob",
        label: "DOB",
        type: "date",
        col: 4,
        value: toStr(form.dob),
      },

      { type: "header", name: "h1", label: "Employment", col: 12 },

      {
        name: "employee_code",
        label: "Employee Code",
        type: "text",
        col: 4,
        value: toStr(form.employee_code),
      },
      {
        name: "join_date",
        label: "Join Date",
        type: "date",
        col: 4,
        value: toStr(form.join_date),
      },

      {
        name: "designation_uuid",
        label: "Designation",
        type: "select",
        col: 6,
        value: toStr(form.designation_uuid),
        dropdownKey: DD.designation,
        dropdownStatus: "active",
      },
      {
        name: "department_uuid",
        label: "Department",
        type: "select",
        col: 6,
        value: toStr(form.department_uuid),
        dropdownKey: DD.department,
        dropdownStatus: "active",
      },
      {
        name: "location_uuid",
        label: "Location",
        type: "select",
        col: 6,
        value: toStr(form.location_uuid),
        dropdownKey: DD.location,
        dropdownStatus: "active",
      },
      {
        name: "cost_center_uuid",
        label: "Cost Center",
        type: "select",
        col: 6,
        value: toStr(form.cost_center_uuid),
        dropdownKey: DD.costCenter,
        dropdownStatus: "active",
      },

      { type: "header", name: "h2", label: "Address", col: 12 },
      {
        name: "address_line1",
        label: "Address Line 1",
        type: "text",
        col: 12,
        value: toStr(form.address_line1),
      },
      {
        name: "address_line2",
        label: "Address Line 2",
        type: "text",
        col: 12,
        value: toStr(form.address_line2),
      },
      {
        name: "city",
        label: "City",
        type: "text",
        col: 4,
        value: toStr(form.city),
      },
      {
        name: "state",
        label: "State",
        type: "text",
        col: 4,
        value: toStr(form.state),
      },
      {
        name: "country",
        label: "Country",
        type: "text",
        col: 4,
        value: toStr(form.country),
      },
      {
        name: "pincode",
        label: "Pincode",
        type: "text",
        col: 4,
        value: toStr(form.pincode),
      },

      { type: "header", name: "h3", label: "Emergency Contact", col: 12 },
      {
        name: "emergency_contact_name",
        label: "Name",
        type: "text",
        col: 6,
        value: toStr(form.emergency_contact_name),
      },
      {
        name: "emergency_contact_phone",
        label: "Phone",
        type: "text",
        col: 3,
        value: toStr(form.emergency_contact_phone),
      },

      // ✅ relation is a dropdown ("emergency_relations") and backend expects emergency_relation_uuid
      {
        name: "emergency_relation_uuid",
        label: "Relation",
        type: "select",
        col: 3,
        value: toStr(form.emergency_relation_uuid),
        dropdownKey: DD.emergencyRelations,
        dropdownStatus: "active",
      },

      { type: "header", name: "h4", label: "Notes", col: 12 },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        col: 12,
        value: toStr(form.notes),
      },
    ],
    [
      form,
      user.email,
      user.display_name,
      DD.costCenter,
      DD.department,
      DD.designation,
      DD.location,
      DD.genders,
      DD.emergencyRelations,
    ],
  );

  const save = async () => {
    if (!uid) return toast.error("Missing uid");

    setSaving(true);
    try {
      // ✅ this now always sends valid JSON primitives
      await updateDetails(uid, buildPayload(form));

      const photoVal: any = form.photo;
      if (photoVal instanceof File) {
        const up = await uploadDetailsPhoto(uid, photoVal);
        setForm((p) => ({ ...p, photo: up.photo_path || p.photo }));
      }

      toast.success("User details updated.");
      await onSaved?.();
      onClose?.();
    } catch (e: any) {
      toast.error(e?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      {loading || saving ? <LoaderCentered /> : null}

      <Card className="p-4 md:p-6 rounded-none border bg-[hsl(var(--card))] space-y-3">
        {/* Reporting manager (custom row) */}
        <div className="w-[400px] mb-2">
          <FieldShell label="Reporting Manager" help helpText={`Please select reporting officer ${toStr(form.__display_name) ? `of ${toStr(form.__display_name)} ` : ""}if any.`} >
            <SmartSelect
              type="single"
              value={toStr(form.reporting_user_id)}
              options={mgrOptions as any}
              placeholder="Select..."
              onChange={(v) => onChange("reporting_user_id", pickValue(v))}
            />
          </FieldShell>
        </div>

        <DynamicForm layout={12} fields={fields} onChange={onChange} />

        <div className="flex justify-end mt-3 gap-3">
          <Button
            variant="outline"
            className="rounded-none btn-pressable"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            className="rounded-none btn-pressable"
            onClick={save}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

(UserDetailsForm as any).formMeta = formMeta;
