// src/views/org/superadmin/helpcontent/parts/HelpVideoEditor.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { Button } from "@/components/ui/button";
import { createVideo, getVideo, renewVideo, updateVideo } from "../api";
import type { EditorMode, HelpTopicRow } from "../types";

type SrcType = "upload" | "embed" | "url";

const FILES_BASE_URL = String(import.meta.env.VITE_FILES_BASE_URL || "").trim().replace(/\/+$/, "");

const withFilesBase = (p?: string | null) => {
  const v = String(p || "").trim();
  if (!v) return "";
  if (/^(https?:)?\/\//i.test(v)) return v;
  if (v.startsWith("blob:") || v.startsWith("data:")) return v;
  if (!FILES_BASE_URL) return v;
  return `${FILES_BASE_URL}/${v.replace(/^\/+/, "")}`;
};

export default function HelpVideoEditor({
  open,
  mode,
  topic,
  helpVideoUuid,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: EditorMode;
  topic: HelpTopicRow | null;
  helpVideoUuid: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoSourceType, setVideoSourceType] = useState<SrcType>("upload");
  const [embedUrl, setEmbedUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [durationSec, setDurationSec] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [file, setFile] = useState<File | null>(null);
  const [localFilePreviewUrl, setLocalFilePreviewUrl] = useState("");

  const isView = mode === "view";

  useEffect(() => {
    if (!file) {
      setLocalFilePreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(file);
    setLocalFilePreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (!open) return;

    (async () => {
      setLoading(true);
      try {
        if (mode === "create") {
          setTitle("");
          setSubtitle("");
          setDescription("");
          setVideoSourceType("upload");
          setEmbedUrl("");
          setFileUrl("");
          setThumbnailUrl("");
          setDurationSec("");
          setSortOrder("0");
          setFile(null);
          return;
        }

        const u = String(helpVideoUuid || "").trim();
        if (!u) throw new Error("help_video_uuid missing");

        const dto = await getVideo(u);

        setTitle(dto.title || "");
        setSubtitle(dto.subtitle || "");
        setDescription(dto.description || "");
        setVideoSourceType((dto.video_source_type as SrcType) || "upload");
        setEmbedUrl(dto.embed_url || "");
        setFileUrl(dto.file_url || "");
        setThumbnailUrl(dto.thumbnail_url || "");
        setDurationSec(dto.duration_sec != null ? String(dto.duration_sec) : "");
        setSortOrder(dto.sort_order != null ? String(dto.sort_order) : "0");
        setFile(null);
      } catch (e: any) {
        toast.error(e?.message || "Load failed");
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [open, mode, helpVideoUuid, onClose]);

  const previewUrl = useMemo(() => {
    if (videoSourceType === "embed") return String(embedUrl || "").trim();
    if (file && localFilePreviewUrl) return localFilePreviewUrl;
    return withFilesBase(fileUrl);
  }, [videoSourceType, embedUrl, file, localFilePreviewUrl, fileUrl]);

  const previewThumbUrl = useMemo(() => {
    return withFilesBase(thumbnailUrl);
  }, [thumbnailUrl]);

  const validate = () => {
    if (!topic?.menu_code) return "Topic missing";
    if (!String(title || "").trim()) return "Title required";

    if (videoSourceType === "upload") {
      if (mode === "create" || mode === "renew") {
        if (!file) return "Video file required";
      }
      if (mode !== "create" && mode !== "renew" && !file && !String(fileUrl || "").trim()) {
        return "Video file required";
      }
    }

    if (videoSourceType === "embed" && !String(embedUrl || "").trim()) return "Embed URL required";
    if (videoSourceType === "url" && !String(fileUrl || "").trim()) return "File URL required";

    return "";
  };

  const buildFd = (action: "save_draft" | "submit") => {
    const fd = new FormData();
    fd.append("menu_code", String(topic?.menu_code || ""));
    fd.append("title", String(title || "").trim());
    fd.append("subtitle", String(subtitle || "").trim());
    fd.append("description", String(description || "").trim());
    fd.append("video_source_type", videoSourceType);
    fd.append("embed_url", String(embedUrl || "").trim());
    fd.append("file_url", String(fileUrl || "").trim());
    fd.append("thumbnail_url", String(thumbnailUrl || "").trim());
    fd.append("duration_sec", String(durationSec || "").trim());
    fd.append("sort_order", String(sortOrder || "0").trim());
    fd.append("action", action);
    if (file) fd.append("file", file);
    return fd;
  };

  const save = async (action: "save_draft" | "submit") => {
    const err = validate();
    if (err) return toast.error(err);
    if (isView) return;

    setSaving(true);
    try {
      const fd = buildFd(action);

      if (mode === "create") {
        await createVideo(fd);
      } else if (mode === "edit") {
        const u = String(helpVideoUuid || "").trim();
        if (!u) throw new Error("help_video_uuid missing");
        await updateVideo(u, fd);
      } else if (mode === "renew") {
        const u = String(helpVideoUuid || "").trim();
        if (!u) throw new Error("help_video_uuid missing");
        await renewVideo(u, fd);
      }

      toast.success(action === "submit" ? "Submitted" : "Saved as draft");
      onSaved();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[hsl(var(--background))] overflow-hidden">
      {loading || saving ? <LoaderCentered overlay opacity={0.6} /> : null}

      <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold truncate">
            {topic?.topic_label || topic?.menu_code || "Help Video"}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            {mode.toUpperCase()} • Topic: {topic?.menu_code || "—"}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isView ? (
            <>
              <Button
                type="button"
                variant="outline"
                className="h-[30px] px-3 text-[12px] rounded-none"
                onClick={() => save("save_draft")}
              >
                Save Draft
              </Button>
              <Button
                type="button"
                className="h-[30px] px-3 text-[12px] rounded-none"
                onClick={() => save("submit")}
              >
                Submit
              </Button>
            </>
          ) : null}

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="text-[12px] font-medium">Title *</div>
            <input
              className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isView}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Subtitle</div>
            <input
              className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              disabled={isView}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Description</div>
            <textarea
              className="border px-2 py-2 text-[12px] bg-background w-full rounded-none resize-none min-h-[90px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isView}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Video Source *</div>
            <select
              className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
              value={videoSourceType}
              onChange={(e) => setVideoSourceType(e.target.value as SrcType)}
              disabled={isView}
            >
              <option value="upload">Upload</option>
              <option value="embed">Embed URL</option>
              <option value="url">Direct URL</option>
            </select>
          </div>

          {videoSourceType === "upload" ? (
            <div className="space-y-1">
              <div className="text-[12px] font-medium">Video File *</div>
              <input
                type="file"
                accept="video/*"
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none pt-1.5"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                disabled={isView}
              />
            </div>
          ) : null}

          {videoSourceType === "embed" ? (
            <div className="space-y-1">
              <div className="text-[12px] font-medium">Embed URL *</div>
              <input
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
                value={embedUrl}
                onChange={(e) => setEmbedUrl(e.target.value)}
                disabled={isView}
              />
            </div>
          ) : null}

          {videoSourceType === "url" ? (
            <div className="space-y-1">
              <div className="text-[12px] font-medium">File URL *</div>
              <input
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                disabled={isView}
              />
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="text-[12px] font-medium">Thumbnail URL</div>
              <input
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                disabled={isView}
              />
            </div>
            <div className="space-y-1">
              <div className="text-[12px] font-medium">Duration (sec)</div>
              <input
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
                value={durationSec}
                onChange={(e) => setDurationSec(e.target.value)}
                disabled={isView}
                inputMode="numeric"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Sort Order</div>
            <input
              className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              disabled={isView}
              inputMode="numeric"
            />
          </div>
        </div>

        <div className="border min-h-[320px] bg-[hsl(var(--card))] p-3">
          <div className="text-[12px] font-semibold mb-2">Preview</div>

          {videoSourceType === "embed" && previewUrl ? (
            <iframe
              className="w-full aspect-video border"
              src={previewUrl}
              title="Video Preview"
              allowFullScreen
            />
          ) : previewUrl ? (
            <video
              src={previewUrl}
              poster={previewThumbUrl || undefined}
              className="w-full aspect-video border bg-black"
              controls
              preload="metadata"
            />
          ) : (
            <div className="w-full aspect-video border flex items-center justify-center text-[12px] text-muted-foreground">
              No preview
            </div>
          )}
        </div>
      </div>
    </div>
  );
}