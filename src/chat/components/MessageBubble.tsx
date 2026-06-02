// src/chat/components/MessageBubble.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { MoreVertical, Edit2, Trash2, Smile, Download, FileText } from "lucide-react";
import type { MessageView } from "../types";

const FILES_BASE = (import.meta as any).env?.VITE_FILES_BASE_URL?.toString().trim?.() || "";

function joinUrl(base: string, path?: string | null) {
  const b = String(base || "").replace(/\/+$/, "");
  const p = String(path || "").trim();
  if (!b || !p) return p || "#";
  return p.startsWith("/") ? `${b}${p}` : `${b}/${p}`;
}

function isEmojiOnly(text?: string | null) {
  if (!text) return false;
  try {
    return /^(?:[\p{Emoji_Presentation}\p{Emoji}\uFE0F]+)$/u.test(text);
  } catch {
    return false;
  }
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

async function forceDownload(url: string, filename?: string) {
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error("download failed");
  const blob = await res.blob();

  const a = document.createElement("a");
  const objUrl = URL.createObjectURL(blob);
  a.href = objUrl;
  a.download = filename || "download";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objUrl);
}

const EMOJIS = ["😀", "😁", "😂", "🤣", "😅", "😊", "😍", "😘", "🤔", "😎", "😭", "👍", "🙏"];

export default function MessageBubble({
  msg,
  mine,
  isGroup,
  meUid,
  uidLabel,
  onEdit,
  onDelete,
  onReact,
}: {
  msg: MessageView;
  mine: boolean;
  isGroup: boolean;
  meUid: string;
  uidLabel?: (uid: string) => string;
  onEdit: (msg: MessageView) => void;
  onDelete: (msg: MessageView) => void;
  onReact: (msg: MessageView, emoji: string) => void;
}) {
  const emojiOnly = useMemo(() => isEmojiOnly(msg.text), [msg.text]);
  const deleted = !!msg.deleted_at;

  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      if (!el.contains(e.target as any)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown, true);
    return () => document.removeEventListener("mousedown", onDown, true);
  }, [menuOpen]);

  const canMenu = !deleted;
  const reactions = msg.reactions || [];
  const atts = msg.attachments || [];

  const senderLabel = msg.sender_name || (uidLabel ? uidLabel(msg.sender_uid) : msg.sender_uid);

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div ref={wrapRef} className="relative group max-w-[80%]">
        <div
          className={`relative text-sm rounded-none
            ${
              emojiOnly
                ? "bg-transparent text-[4rem] leading-none shadow-none p-1"
                : mine
                ? "bg-[hsl(var(--accent))] text-white p-3 shadow-sm"
                : "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] border border-[hsl(var(--border))] p-3 shadow-sm"
            }`}
        >
          {/* Trigger: mine => 3-dot on hover, others => smile on hover */}
          {canMenu ? (
            mine ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((v) => !v);
                }}
                className={`absolute top-0 right-0 w-7 h-7 flex items-center justify-center rounded-none
                  border border-[hsl(var(--border))] bg-[hsl(var(--card))]/85
                  ${menuOpen ? "opacity-100" : "opacity-0"} group-hover:opacity-100
                `}
                title="Menu"
              >
                <MoreVertical size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((v) => !v);
                }}
                className={`absolute top-0 left-0 w-7 h-7 flex items-center justify-center rounded-none
                  border border-[hsl(var(--border))] bg-[hsl(var(--card))]/85
                  ${menuOpen ? "opacity-100" : "opacity-0"} group-hover:opacity-100
                `}
                title="React"
              >
                <Smile size={14} />
              </button>
            )
          ) : null}

          {deleted ? (
            <p className="italic opacity-70">Message deleted</p>
          ) : (
            <>
              {isGroup && !mine && !emojiOnly ? (
                <div className="text-xs font-semibold opacity-80 mb-1">{senderLabel}</div>
              ) : null}

              {msg.text ? <p className={emojiOnly ? "text-center" : ""}>{msg.text}</p> : null}

              {/* Attachments: open in new tab, download via hover button */}
              {atts.length > 0 && (
                <div className="mt-2 space-y-2 text-green-900">
                  {atts.map((a) => {
                    const url = joinUrl(FILES_BASE, a.path);
                    const isImg = (a.mime_type || "").startsWith("image/");
                    const isPdf = (a.mime_type || "") === "application/pdf";

                    return (
                      <div
                        key={a.attachment_uuid}
                        className="relative border border-[hsl(var(--border))] bg-[hsl(var(--background))] rounded-none overflow-hidden"
                      >
                        {/* Hover download */}
                        <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            className="w-8 h-8 flex items-center justify-center border border-[hsl(var(--border))] bg-[hsl(var(--card))] rounded-none"
                            title="Download"
                            onClick={async (e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              try {
                                await forceDownload(url, a.file_name || "download");
                              } catch {
                                window.open(url, "_blank", "noopener,noreferrer");
                              }
                            }}
                          >
                            <Download size={14} />
                          </button>
                        </div>

                        {isImg ? (
                          <a href={url} target="_blank" rel="noreferrer" className="block">
                            <img src={url} alt={a.file_name} className="max-h-[280px] w-auto object-contain" />
                          </a>
                        ) : isPdf ? (
                          <a href={url} target="_blank" rel="noreferrer" className="block p-3 hover:opacity-90">
                            <div className="flex items-center gap-2">
                              <FileText size={18} />
                              <div className="min-w-0">
                                <div className="font-medium text-xs truncate text-green-600 ">{a.file_name}</div>
                              </div>
                            </div>
                          </a>
                        ) : (
                          <a href={url} target="_blank" rel="noreferrer" className="block p-3 hover:opacity-90">
                            <div className="font-medium text-xs">{a.file_name}</div>
                            <div className="text-[10px] opacity-70">{a.mime_type || "file"}</div>
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {!emojiOnly ? (
                <div className="mt-2 text-[10px] opacity-70 text-right">
                  {fmtTime(msg.created_at)}
                  {msg.edited_at ? " · edited" : ""}
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Reactions */}
        {!deleted && reactions.length > 0 ? (
          <div className={`mt-1 flex flex-wrap gap-1 ${mine ? "justify-end" : "justify-start"}`}>
            {reactions.map((r) => {
              const mineReacted = !!meUid && r.users.includes(meUid);
              const title = r.users.map((u) => (uidLabel ? uidLabel(u) : u)).join(", ");
              return (
                <button
                  key={r.emoji}
                  type="button"
                  className={`px-2 py-1 text-xs border border-[hsl(var(--border))] bg-[hsl(var(--card))] rounded-none flex items-center gap-1 ${
                    mineReacted ? "opacity-100" : "opacity-80"
                  }`}
                  title={title}
                  onClick={() => onReact(msg, r.emoji)}
                >
                  <span className="text-sm leading-none">{r.emoji}</span>
                  <span className="text-[10px] opacity-70">{r.users.length}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Menu */}
        {canMenu && menuOpen ? (
          <div
            className={`absolute z-50 top-[40px] ${mine ? "right-0" : "left-0"} border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-lg rounded-none p-2`}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-stretch gap-2">
              <div className="grid grid-cols-7 gap-1 w-[252px]">
                {EMOJIS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    className="w-8 h-8 flex items-center justify-center text-[20px] leading-none select-none rounded-none
                      border border-[hsl(var(--border))] bg-[hsl(var(--background))]"
                    onClick={() => {
                      onReact(msg, e);
                      setMenuOpen(false);
                    }}
                  >
                    {e}
                  </button>
                ))}
              </div>

              {mine && !emojiOnly && !deleted ? (
                <div className="flex flex-col justify-between">
                  <Button
                    size="icon"
                    variant="outline"
                    className="rounded-none w-8 h-8"
                    title="Edit"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(msg);
                    }}
                  >
                    <Edit2 size={14} />
                  </Button>

                  <Button
                    size="icon"
                    variant="outline"
                    className="rounded-none w-8 h-8"
                    title="Delete"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(msg);
                    }}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
