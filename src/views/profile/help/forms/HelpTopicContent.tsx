"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Video, CalendarDays, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import PaginatedA4 from "@/compos/other/LexicalPaginatedA4";
import LexicalPlaygroundEditor from "@/components/lexical-playground/LexicalEditorPlayground";
import { uploadDmsImage } from "@/views/dms/files/dmsFiles.api";
import { getHelpTopicDetail, getSignedHelpVideoUrl } from "../api";
import Hls from "hls.js";
import type {
  HelpTopicAssetRow,
  HelpTopicDetail,
  HelpTreeNode,
} from "../types";

const EMPTY_EDITOR_JSON = {
  root: {
    type: "root",
    version: 1,
    indent: 0,
    format: "",
    direction: null,
    children: [
      {
        type: "paragraph",
        version: 1,
        indent: 0,
        format: "",
        direction: null,
        children: [],
      },
    ],
  },
};

function safeJsonParse(v: any, fallback: any) {
  try {
    if (v == null) return fallback;
    if (typeof v === "object") return v;
    const s = String(v || "").trim();
    if (!s) return fallback;
    return JSON.parse(s);
  } catch {
    return fallback;
  }
}

export default function HelpTopicContent({
  selected,
  onNotHelpful,
}: {
  selected: HelpTreeNode | null;
  onNotHelpful: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<HelpTopicDetail | null>(null);
  const [activeAsset, setActiveAsset] = useState<HelpTopicAssetRow | null>(
    null,
  );

  useEffect(() => {
    if (!selected) {
      setDetail(null);
      setActiveAsset(null);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        setLoading(true);

        const data = await getHelpTopicDetail({
          topic_key: selected.key,
          route: selected.route,
        });

        if (cancelled) return;

        setDetail(data);

        const firstAsset = data.documents?.[0] || data.videos?.[0] || null;
        setActiveAsset(firstAsset);
      } catch (err) {
        console.error("Help topic detail:", err);
        if (!cancelled) {
          setDetail({
            topic_key: selected.key,
            topic_label: selected.label,
            route: selected.route,
            path: selected.path,
            overview: null,
            steps: [],
            related_links: [],
            documents: [],
            videos: [],
          });
          setActiveAsset(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selected]);

  const headerPath = useMemo(
    () => detail?.path || selected?.path || [],
    [detail, selected],
  );

  if (!selected) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p className="text-xs text-muted-foreground">
          Select a module or screen from the left tree to view help.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex-1 min-h-0 flex">
        <div className="w-[220px] min-w-[220px] border-r flex flex-col bg-[hsl(var(--card))]">
          <AssetSection
            title="Documents"
            icon={<FileText className="w-3.5 h-3.5" />}
            items={detail?.documents || []}
            activeAssetUuid={activeAsset?.asset_uuid || null}
            onSelect={setActiveAsset}
            loading={loading}
            className="h-1/2 border-b"
            emptyText="No documents"
            kind="document"
          />

          <AssetSection
            title="Videos"
            icon={<Video className="w-3.5 h-3.5" />}
            items={detail?.videos || []}
            activeAssetUuid={activeAsset?.asset_uuid || null}
            onSelect={setActiveAsset}
            loading={loading}
            className="h-1/2"
            emptyText="No videos"
            kind="video"
          />
        </div>

        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0 overflow-auto">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                Loading help content...
              </div>
            ) : activeAsset ? (
              <ActiveAssetViewer asset={activeAsset} />
            ) : (
              <FallbackHelpBody detail={detail} selected={selected} />
            )}
          </div>

          <div className="border-t px-4 py-2 flex items-center justify-between text-[11px]">
            <span>Was this help topic useful?</span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-none btn-pressable"
              >
                Yes
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-none btn-pressable"
                onClick={onNotHelpful}
              >
                No, send feedback
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AssetSection({
  title,
  icon,
  items,
  activeAssetUuid,
  onSelect,
  loading,
  className,
  emptyText,
  kind,
}: {
  title: string;
  icon: React.ReactNode;
  items: HelpTopicAssetRow[];
  activeAssetUuid: string | null;
  onSelect: (asset: HelpTopicAssetRow) => void;
  loading: boolean;
  className?: string;
  emptyText: string;
  kind: "document" | "video";
}) {
  return (
    <div className={`min-h-0 flex flex-col ${className || ""}`}>
      <div className="px-2 py-2 border-b flex items-center gap-1.5 text-[11px] font-semibold">
        {icon}
        <span>{title}</span>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-2 space-y-2">
        {loading && (
          <p className="text-[10px] text-muted-foreground">Loading...</p>
        )}

        {!loading && items.length === 0 && (
          <p className="text-[10px] text-muted-foreground">{emptyText}</p>
        )}

        {!loading &&
          items.map((item) => {
            const active = activeAssetUuid === item.asset_uuid;

            if (kind === "document") {
              return (
                <button
                  key={item.asset_uuid}
                  type="button"
                  onClick={() => onSelect(item)}
                  className={[
                    "w-full text-left border text-[10px] overflow-hidden transition-colors",
                    active
                      ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-white"
                      : "bg-[hsl(var(--background))] hover:bg-[hsl(var(--muted))]",
                  ].join(" ")}
                >


                  <div className="px-2 py-1.5 space-y-1">
                    <div className="line-clamp-2 font-medium leading-4">
                      {item.title}
                    </div>

                    {!!item.subtitle && (
                      <div className="line-clamp-2 opacity-80">
                        {item.subtitle}
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-[9px] opacity-80">
                      <CalendarDays className="w-3 h-3" />
                      <span>{fmtDate(item.last_updated_at)}</span>
                    </div>
                  </div>
                </button>
              );
            }

            return (
              <button
                key={item.asset_uuid}
                type="button"
                onClick={() => onSelect(item)}
                className={[
                  "w-full text-left border text-[10px] overflow-hidden transition-colors",
                  active
                    ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] text-white"
                    : "bg-[hsl(var(--background))] hover:bg-[hsl(var(--muted))]",
                ].join(" ")}
              >
                <div className="h-[74px] border-b bg-[hsl(var(--muted))] flex items-center justify-center overflow-hidden">
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1 text-[9px] text-muted-foreground px-2 text-center">
                      <Video className="w-4 h-4" />
                      <span>No thumbnail</span>
                    </div>
                  )}
                </div>

                <div className="px-2 py-1.5 space-y-1">
                  <div className="line-clamp-2 font-medium leading-4">
                    {item.title}
                  </div>

                  <div className="flex items-center gap-1 text-[9px] opacity-80">
                    <CalendarDays className="w-3 h-3" />
                    <span>{fmtDate(item.last_updated_at)}</span>
                  </div>
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}

function ActiveAssetViewer({ asset }: { asset: HelpTopicAssetRow }) {
  const isVideo = asset.kind === "video";
  const docJson = safeJsonParse(asset.lexical_json, EMPTY_EDITOR_JSON);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [signedVideoUrl, setSignedVideoUrl] = useState("");
  const [videoBusy, setVideoBusy] = useState(false);

  useEffect(() => {
    let mounted = true;
    let hls: Hls | null = null;

    async function setup() {
      const kind = String(asset?.kind || "").toLowerCase();
      const embedUrl = String(asset?.embed_url || "").trim();
      const fileUrl = String(asset?.file_url || "").trim();

      if (kind !== "video") {
        setSignedVideoUrl("");
        return;
      }

      if (embedUrl) {
        setSignedVideoUrl("");
        return;
      }

      if (!fileUrl) {
        setSignedVideoUrl("");
        return;
      }

      try {
        setVideoBusy(true);

        const signed = await getSignedHelpVideoUrl(fileUrl, 300);
        if (!mounted) return;

        setSignedVideoUrl(signed);

        const video = videoRef.current;
        if (!video) return;

        const lower = signed.toLowerCase();

        if (lower.includes(".m3u8")) {
          if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = signed;
          } else if (Hls.isSupported()) {
            hls = new Hls({
              enableWorker: true,
              lowLatencyMode: true,
            });
            hls.loadSource(signed);
            hls.attachMedia(video);
          } else {
            video.src = signed;
          }
        }
      } catch (err) {
        console.error("Signed help video:", err);
        if (mounted) setSignedVideoUrl("");
      } finally {
        if (mounted) setVideoBusy(false);
      }
    }

    setup();

    return () => {
      mounted = false;
      if (hls) hls.destroy();
    };
  }, [asset]);

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      {isVideo ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <div className="w-full h-full max-w-[1100px] mx-auto flex items-start justify-center">
            <div className="border bg-black rounded-none overflow-hidden w-full h-full max-h-full">
              {asset.embed_url ? (
                <iframe
                  className="w-full h-full"
                  src={asset.embed_url}
                  title={asset.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : asset.file_url ? (
                videoBusy ? (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground bg-black">
                    Loading video...
                  </div>
                ) : signedVideoUrl ? (
                  signedVideoUrl.toLowerCase().includes(".m3u8") ? (
                    <video
                      ref={videoRef}
                      className="w-full h-full object-contain bg-black"
                      controls
                      controlsList="nodownload noplaybackrate"
                      disablePictureInPicture
                      preload="metadata"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={signedVideoUrl}
                      className="w-full h-full object-contain bg-black"
                      controls
                      controlsList="nodownload noplaybackrate"
                      disablePictureInPicture
                      preload="metadata"
                    />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground bg-[hsl(var(--muted))]">
                    Video source not available
                  </div>
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground bg-[hsl(var(--muted))]">
                  Video source not available
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto ">
          <div className="space-y-3">
            {asset.lexical_json ? (
              <div className="w-full overflow-auto">
                <PaginatedA4 className="overflow-hidden">
                  <LexicalPlaygroundEditor
                    initialValue={docJson}
                    onChange={() => {}}
                    uploadImage={uploadDmsImage}
                    readOnly
                  />
                </PaginatedA4>
              </div>
            ) : asset.html_content ? (
              <section className="border  bg-[hsl(var(--card))]">
                <div
                  className="prose prose-sm max-w-none text-[12px]"
                  dangerouslySetInnerHTML={{ __html: asset.html_content }}
                />
              </section>
            ) : asset.file_url ? (
              <div className="border h-full min-h-[500px] bg-white">
                <iframe
                  src={asset.file_url}
                  title={asset.title}
                  className="w-full h-[70vh]"
                />
              </div>
            ) : (
              <div className="border px-3 py-3 text-xs text-muted-foreground">
                Document content not available.
              </div>
            )}

            {asset.file_url ? (
              <div className="flex justify-end">
                <a
                  href={asset.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] underline"
                >
                  Open full document <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function FallbackHelpBody({
  detail,
  selected,
}: {
  detail: HelpTopicDetail | null;
  selected: HelpTreeNode;
}) {
  return (
    <div className="px-4 py-3 space-y-4 text-xs">
      <section className="border px-3 py-2 bg-[hsl(var(--card))]">
        <h3 className="text-xs font-semibold mb-1">Overview</h3>
        <p className="text-[11px] text-muted-foreground">
          {detail?.overview ||
            `No document or video is linked yet for ${selected.label}.`}
        </p>
      </section>

      {!!detail?.steps?.length && (
        <section className="border px-3 py-2 bg-[hsl(var(--card))]">
          <h3 className="text-xs font-semibold mb-1">Typical steps</h3>
          <ol className="list-decimal list-inside space-y-1 text-[11px]">
            {detail.steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {!!detail?.related_links?.length && (
        <section className="border px-3 py-2 bg-[hsl(var(--card))]">
          <h3 className="text-xs font-semibold mb-1">Related help</h3>
          <ul className="list-disc list-inside text-[11px] space-y-1">
            {detail.related_links.map((x, idx) => (
              <li key={idx}>
                {x.href ? (
                  <a
                    href={x.href}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {x.label}
                  </a>
                ) : (
                  x.label
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function fmtDate(v?: string | null) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
