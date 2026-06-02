// src/chat/components/ChatList.tsx
import React from "react";
import type { ChatConversationListItem, ChatUserPick } from "../types";

const FILES_BASE = (import.meta as any).env?.VITE_FILES_BASE_URL?.toString().trim?.() || "";

function joinUrl(base: string, path?: string | null) {
  const b = String(base || "").replace(/\/+$/, "");
  const p = String(path || "").trim();
  if (!b || !p) return p || "";
  return p.startsWith("/") ? `${b}${p}` : `${b}/${p}`;
}

function Avatar({ src, label }: { src?: string | null; label: string }) {
  const initial = (label || "?").trim().charAt(0).toUpperCase();
  const url = src ? joinUrl(FILES_BASE, src) : "";

  return (
    <div className="w-10 h-10 border border-[hsl(var(--border))] bg-[hsl(var(--muted))] flex items-center justify-center overflow-hidden rounded-none shrink-0">
      {url ? (
        <img
          src={url}
          alt={label}
          className="w-full h-full object-cover"
          onError={(e) => ((e.currentTarget as any).style.display = "none")}
        />
      ) : (
        <span className="text-xs font-semibold opacity-80">{initial}</span>
      )}
    </div>
  );
}

export type ChatListItem =
  | {
      kind: "conv";
      key: string;
      label: string;
      sub: string;
      unread: number;
      lastAt: string | null;
      avatarPath: string | null;
      conv: ChatConversationListItem;
    }
  | {
      kind: "user";
      key: string;
      label: string;
      sub: string;
      unread: number;
      lastAt: string | null;
      avatarPath: string | null;
      user: ChatUserPick;
    };

export default function ChatList({
  items,
  loading,
  onPickConv,
  onPickUser,
}: {
  items: ChatListItem[];
  loading?: boolean;
  onPickConv: (c: ChatConversationListItem) => void;
  onPickUser: (u: ChatUserPick) => void;
}) {
  if (loading) return <div className="p-3 text-sm opacity-70">Loading...</div>;

  return (
    <div className="border-t border-[hsl(var(--border))]">
      {items.length === 0 ? (
        <div className="p-3 text-sm opacity-70">No results</div>
      ) : (
        items.map((it) => (
          <button
            key={it.key}
            type="button"
            onClick={() => (it.kind === "conv" ? onPickConv(it.conv) : onPickUser(it.user))}
            className="w-full text-left p-3 flex items-center gap-3 hover:bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))] rounded-none"
          >
            <Avatar src={it.avatarPath} label={it.label} />

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium truncate">{it.label}</div>

                {it.unread > 0 ? (
                  <div className="text-xs px-2 py-1 bg-[hsl(var(--accent))] text-white rounded-none shrink-0">
                    {it.unread}
                  </div>
                ) : null}
              </div>

              <div className="text-xs opacity-70 truncate">{it.sub}</div>
            </div>
          </button>
        ))
      )}
    </div>
  );
}
