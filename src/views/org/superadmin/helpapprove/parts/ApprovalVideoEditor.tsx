"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { Button } from "@/components/ui/button";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import {
  approveVideo,
  getVideo,
  rejectVideo,
  revertVideo,
  updateVideo,
} from "../api";

type SrcType = "upload" | "embed" | "url";

const FILES_BASE_URL = String(import.meta.env.VITE_FILES_BASE_URL || "")
  .trim()
  .replace(/\/+$/, "");

const withFilesBase = (p?: string | null) => {
  const v = String(p || "").trim();
  if (!v) return "";
  if (/^(https?:)?\/\//i.test(v)) return v;
  if (v.startsWith("blob:") || v.startsWith("data:")) return v;
  if (!FILES_BASE_URL) return v;
  return `${FILES_BASE_URL}/${v.replace(/^\/+/, "")}`;
};

export default function ApprovalVideoEditor({
  open,
  helpVideoUuid,
  onClose,
  onDone,
}: {
  open: boolean;
  helpVideoUuid: string | null;
  onClose: () => void;
  onDone: () => Promise<void> | void;
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [menuCode, setMenuCode] = useState("");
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

  const [baseSnapshot, setBaseSnapshot] = useState("");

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
        const u = String(helpVideoUuid || "").trim();
        if (!u) throw new Error("help_video_uuid missing");

        const dto = await getVideo(u);
        setMenuCode(dto.menu_code || "");
        setTitle(dto.title || "");
        setSubtitle(dto.subtitle || "");
        setDescription(dto.description || "");
        setVideoSourceType((dto.video_source_type as SrcType) || "upload");
        setEmbedUrl(dto.embed_url || "");
        setFileUrl(dto.file_url || "");
        setThumbnailUrl(dto.thumbnail_url || "");
        setDurationSec(
          dto.duration_sec != null ? String(dto.duration_sec) : "",
        );
        setSortOrder(dto.sort_order != null ? String(dto.sort_order) : "0");
        setFile(null);

        setBaseSnapshot(
          JSON.stringify({
            title: dto.title || "",
            subtitle: dto.subtitle || "",
            description: dto.description || "",
            video_source_type: dto.video_source_type || "upload",
            embed_url: dto.embed_url || "",
            file_url: dto.file_url || "",
            thumbnail_url: dto.thumbnail_url || "",
            duration_sec:
              dto.duration_sec != null ? String(dto.duration_sec) : "",
            sort_order: dto.sort_order != null ? String(dto.sort_order) : "0",
            has_file: false,
          }),
        );
      } catch (e: any) {
        toast.error(e?.message || "Load failed");
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [open, helpVideoUuid, onClose]);

  const previewUrl = useMemo(() => {
    if (videoSourceType === "embed") return String(embedUrl || "").trim();
    if (file && localFilePreviewUrl) return localFilePreviewUrl;
    return withFilesBase(fileUrl);
  }, [videoSourceType, embedUrl, file, localFilePreviewUrl, fileUrl]);

  const previewThumbUrl = useMemo(() => {
    return withFilesBase(thumbnailUrl);
  }, [thumbnailUrl]);

  const currentSnapshot = useMemo(
    () =>
      JSON.stringify({
        title: title || "",
        subtitle: subtitle || "",
        description: description || "",
        video_source_type: videoSourceType || "upload",
        embed_url: embedUrl || "",
        file_url: fileUrl || "",
        thumbnail_url: thumbnailUrl || "",
        duration_sec: durationSec || "",
        sort_order: sortOrder || "0",
        has_file: !!file,
      }),
    [
      title,
      subtitle,
      description,
      videoSourceType,
      embedUrl,
      fileUrl,
      thumbnailUrl,
      durationSec,
      sortOrder,
      file,
    ],
  );

  const dirty = currentSnapshot !== baseSnapshot;

  const buildFd = () => {
    const fd = new FormData();
    fd.append("menu_code", String(menuCode || ""));
    fd.append("title", String(title || "").trim());
    fd.append("subtitle", String(subtitle || "").trim());
    fd.append("description", String(description || "").trim());
    fd.append("video_source_type", videoSourceType);
    fd.append("embed_url", String(embedUrl || "").trim());
    fd.append("file_url", String(fileUrl || "").trim());
    fd.append("thumbnail_url", String(thumbnailUrl || "").trim());
    fd.append("duration_sec", String(durationSec || "").trim());
    fd.append("sort_order", String(sortOrder || "0").trim());
    fd.append("action", "submit");
    if (file) fd.append("file", file);
    return fd;
  };

  const persistSubmitted = async () => {
    const u = String(helpVideoUuid || "").trim();
    if (!u) throw new Error("help_video_uuid missing");

    await updateVideo(u, buildFd());
    setBaseSnapshot(currentSnapshot);
  };

  const doSave = async () => {
    setSaving(true);
    try {
      await persistSubmitted();
      toast.success("Changes saved");
      await onDone();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const doApprove = async () => {
    setSaving(true);
    try {
      if (dirty) await persistSubmitted();
      await approveVideo(String(helpVideoUuid || ""));
      toast.success("Approved");
      await onDone();
    } catch (e: any) {
      toast.error(e?.message || "Approve failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmAction = (action: "reject" | "revert") => {
    const label = action === "reject" ? "Reject Video" : "Revert Video";
    const msg =
      action === "reject"
        ? "Are you sure you want to reject this video?"
        : "Are you sure you want to revert this video?";

    showConfirmToast({
      title: label,
      message: msg,
      yesLabel: action === "reject" ? "Reject" : "Revert",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        required: true,
        label: "Remarks",
        placeholder: "Enter remarks...",
        minLength: 1,
        maxLength: 500,
        rows: 4,
      },
      onYes: async (data) => {
        const text = String(data?.remarks || "").trim();

        if (!text) {
          toast.error("Remarks required");
          return;
        }

        setSaving(true);
        try {
          if (dirty) await persistSubmitted();

          const u = String(helpVideoUuid || "").trim();
          if (!u) throw new Error("help_video_uuid missing");

          if (action === "reject") {
            await rejectVideo(u, text);
            toast.success("Rejected");
          } else {
            await revertVideo(u, text);
            toast.success("Reverted");
          }

          await onDone();
        } catch (e: any) {
          toast.error(e?.message || "Action failed");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[hsl(var(--background))] overflow-hidden">
      {loading || saving ? <LoaderCentered overlay opacity={0.6} /> : null}

      <div className="border-b bg-[hsl(var(--card))] px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold truncate">Video Review</div>
          <div className="text-[10px] text-muted-foreground truncate">
            Submitted • Topic: {menuCode || "—"}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={doSave}
          >
            Save Changes
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => confirmAction("revert")}
          >
            Revert
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={() => confirmAction("reject")}
          >
            Reject
          </Button>

          <Button
            type="button"
            className="h-[30px] px-3 text-[12px] rounded-none"
            onClick={doApprove}
          >
            Approve
          </Button>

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
            />
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Subtitle</div>
            <input
              className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Description</div>
            <textarea
              className="border px-2 py-2 text-[12px] bg-background w-full rounded-none resize-none min-h-[90px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <div className="text-[12px] font-medium">Video Source *</div>
            <select
              className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
              value={videoSourceType}
              onChange={(e) => setVideoSourceType(e.target.value as SrcType)}
            >
              <option value="upload">Upload</option>
              <option value="embed">Embed URL</option>
              <option value="url">Direct URL</option>
            </select>
          </div>

          {videoSourceType === "upload" ? (
            <div className="space-y-1">
              <div className="text-[12px] font-medium">Replace Video File</div>
              <input
                type="file"
                accept="video/*"
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none pt-1.5"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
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
              />
            </div>
            <div className="space-y-1">
              <div className="text-[12px] font-medium">Duration (sec)</div>
              <input
                className="h-9 border px-2 text-[12px] bg-background w-full rounded-none"
                value={durationSec}
                onChange={(e) => setDurationSec(e.target.value)}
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
