// src/views/org/superadmin/vms/tabs/versioning/VmsVersionUploadDrawer.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import SmartDrawer from "@/compos/other/SmartDrawer";
import { createRelease, uploadReleaseAsset } from "./versioning.api";
import type {
  VmsVersionAssetRole,
  VmsVersionCreateRequest,
  VmsVersionGridRow,
} from "./versioning.types";

const FIXED_MODULE_CODE = "VMS_DESKTOP_OFFLINE";
const FIXED_PLATFORM_CODE = "windows";

function toStr(v: any) {
  return String(v ?? "");
}

function ymdhm(v?: string | null) {
  const s = String(v || "").trim();
  if (!s) return "";
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

type FormState = {
  module_code: string;
  platform_code: string;
  version_code: string;
  release_title: string;
  release_notes: string;
  release_kind: "full" | "patch" | "hotfix";
  published_at: string;
  is_latest: boolean;
  is_mandatory: boolean;
  is_active: boolean;
  patch_from_version: string;
  patch_to_version: string;
};

export default function VmsVersionUploadDrawer({
  open,
  onOpenChange,
  row,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: VmsVersionGridRow | null;
  onSaved?: () => void | Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>({
    module_code: FIXED_MODULE_CODE,
    platform_code: FIXED_PLATFORM_CODE,
    version_code: "",
    release_title: "",
    release_notes: "",
    release_kind: "full",
    published_at: "",
    is_latest: false,
    is_mandatory: false,
    is_active: true,
    patch_from_version: "",
    patch_to_version: "",
  });
  const [fullFile, setFullFile] = useState<File | null>(null);
  const [miniFile, setMiniFile] = useState<File | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm({
      module_code: FIXED_MODULE_CODE,
      platform_code: FIXED_PLATFORM_CODE,
      version_code: row?.version_code || "",
      release_title: row?.release_title || "",
      release_notes: row?.release_notes || "",
      release_kind: row?.release_kind || "full",
      published_at: row?.published_at ? ymdhm(row.published_at) : "",
      is_latest: !!row?.is_latest,
      is_mandatory: !!row?.is_mandatory,
      is_active: row ? !!row.is_active : true,
      patch_from_version: "",
      patch_to_version: row?.version_code || "",
    });
    setFullFile(null);
    setMiniFile(null);
  }, [open, row]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const payload: VmsVersionCreateRequest = {
        module_code: FIXED_MODULE_CODE,
        platform_code: FIXED_PLATFORM_CODE,
        version_code: toStr(form.version_code).trim(),
        release_title: toStr(form.release_title).trim() || null,
        release_notes: toStr(form.release_notes).trim() || null,
        release_kind: form.release_kind,
        is_latest: !!form.is_latest,
        is_mandatory: !!form.is_mandatory,
        is_active: !!form.is_active,
        published_at: toStr(form.published_at).trim() || null,
      };

      if (!payload.version_code) throw new Error("Version required.");

      const created = await createRelease(payload);

      if (fullFile) {
        await uploadReleaseAsset(created.release_uuid, fullFile, {
          asset_role: "full_installer",
          to_version_code: payload.version_code,
          is_primary: true,
          is_active: true,
          mime_type: fullFile.type || "application/octet-stream",
        });
      }

      if (miniFile) {
        const role: VmsVersionAssetRole = "patch_installer";

        await uploadReleaseAsset(created.release_uuid, miniFile, {
          asset_role: role,
          from_version_code: toStr(form.patch_from_version).trim() || null,
          to_version_code:
            toStr(form.patch_to_version).trim() || payload.version_code,
          is_primary: true,
          is_active: true,
          mime_type: miniFile.type || "application/octet-stream",
        });
      }

      toast.success("Version release created.");
      await onSaved?.();
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to save release.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SmartDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Create Version Release"
      subtitle="Create a release and optionally upload full and mini installers."
      width="900px"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <label className="text-xs font-medium mb-1 block">Module Code</label>
            <div className="w-full border rounded px-3 py-2 text-sm bg-muted">
              {FIXED_MODULE_CODE}
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-medium mb-1 block">Platform</label>
            <div className="w-full border rounded px-3 py-2 text-sm bg-muted">
              {FIXED_PLATFORM_CODE}
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-medium mb-1 block">Version</label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.version_code}
              onChange={(e) => setField("version_code", e.target.value)}
              placeholder="1.0.0"
            />
          </div>

          <div className="md:col-span-6">
            <label className="text-xs font-medium mb-1 block">Release Title</label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.release_title}
              onChange={(e) => setField("release_title", e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-xs font-medium mb-1 block">Release Kind</label>
            <select
              className="w-full border rounded px-3 py-2 text-sm bg-background"
              value={form.release_kind}
              onChange={(e) =>
                setField("release_kind", e.target.value as FormState["release_kind"])
              }
            >
              <option value="full">Full</option>
              <option value="patch">Patch</option>
              <option value="hotfix">Hotfix</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="text-xs font-medium mb-1 block">Published At</label>
            <input
              type="datetime-local"
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.published_at}
              onChange={(e) => setField("published_at", e.target.value)}
            />
          </div>

          <div className="md:col-span-12">
            <label className="text-xs font-medium mb-1 block">Release Notes</label>
            <textarea
              className="w-full border rounded px-3 py-2 text-sm min-h-[120px]"
              value={form.release_notes}
              onChange={(e) => setField("release_notes", e.target.value)}
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <input
              id="is_latest"
              type="checkbox"
              checked={form.is_latest}
              onChange={(e) => setField("is_latest", e.target.checked)}
            />
            <label htmlFor="is_latest" className="text-sm">
              Mark as Latest
            </label>
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <input
              id="is_mandatory"
              type="checkbox"
              checked={form.is_mandatory}
              onChange={(e) => setField("is_mandatory", e.target.checked)}
            />
            <label htmlFor="is_mandatory" className="text-sm">
              Mandatory
            </label>
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <input
              id="is_active"
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setField("is_active", e.target.checked)}
            />
            <label htmlFor="is_active" className="text-sm">
              Active
            </label>
          </div>

          <div className="md:col-span-12 pt-2">
            <div className="text-sm font-semibold">Patch Installer Meta</div>
          </div>

          <div className="md:col-span-6">
            <label className="text-xs font-medium mb-1 block">
              Patch Installer From Version
            </label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.patch_from_version}
              onChange={(e) => setField("patch_from_version", e.target.value)}
              placeholder="1.0.0"
            />
          </div>

          <div className="md:col-span-6">
            <label className="text-xs font-medium mb-1 block">
              Patch Installer To Version
            </label>
            <input
              className="w-full border rounded px-3 py-2 text-sm"
              value={form.patch_to_version}
              onChange={(e) => setField("patch_to_version", e.target.value)}
              placeholder="1.0.1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="border p-3 rounded">
            <div className="text-xs font-medium mb-2">Full Installer</div>
            <input
              type="file"
              onChange={(e) => setFullFile(e.target.files?.[0] || null)}
            />
            <div className="text-[11px] text-muted-foreground mt-2">
              {fullFile ? fullFile.name : "No file selected"}
            </div>
          </div>

          <div className="border p-3 rounded">
            <div className="text-xs font-medium mb-2">Patch Installer</div>
            <input
              type="file"
              onChange={(e) => setMiniFile(e.target.files?.[0] || null)}
            />
            <div className="text-[11px] text-muted-foreground mt-2">
              {miniFile ? miniFile.name : "No file selected"}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </SmartDrawer>
  );
}