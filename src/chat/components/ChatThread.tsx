// src/chat/components/ChatThread.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronLeft, Settings, X } from "lucide-react";
import type { ChatConversationListItem, ChatUserPick, MessageView } from "../types";
import MessageBubble from "./MessageBubble";
import MessageComposer from "./MessageComposer";
import GroupManageDialog from "./GroupManageDialog";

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
    <div className="w-9 h-9 border border-[hsl(var(--border))] bg-[hsl(var(--muted))] flex items-center justify-center overflow-hidden rounded-none shrink-0">
      {url ? (
        <img src={url} alt={label} className="w-full h-full object-cover" onError={(e) => ((e.currentTarget as any).style.display = "none")} />
      ) : (
        <span className="text-sm text-[hsl(var(--foreground))] font-semibold opacity-80">{initial}</span>
      )}
    </div>
  );
}

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function fmtDay(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

export default function ChatThread({
  title,
  avatarPath,
  isGroup,
  conv,
  users = [],
  messages,
  loading,
  onBack,
  onCloseApp,
  onSend,
  onSendFiles,
  onEdit,
  onDelete,
  onReact,
  onGroupSaved,
  meUid,
  uidLabel,
}: {
  title: string;
  avatarPath?: string | null;
  isGroup?: boolean;
  conv?: ChatConversationListItem | null;
  users?: ChatUserPick[];
  messages: MessageView[];
  loading: boolean;

  onBack: () => void;
  onCloseApp?: () => void;

  onSend: (text: string) => void;
  onSendFiles: (files: File[]) => void;
  onEdit: (msg: MessageView) => void;
  onDelete: (msg: MessageView) => void;
  onReact: (msg: MessageView, emoji: string) => void;
  onGroupSaved?: () => void;

  meUid: string;
  uidLabel?: (uid: string) => string;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [showDown, setShowDown] = useState(false);
  const [groupManageOpen, setGroupManageOpen] = useState(false);

  const ordered = useMemo(() => [...messages].sort((a, b) => a.message_id - b.message_id), [messages]);
  const lastMessageId = ordered[ordered.length - 1]?.message_id || 0;

  const scrollToBottom = (smooth = false) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "end" });
  };

  const updateDownState = () => {
    const el = scrollRef.current;
    if (!el) return;

    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowDown(distanceFromBottom > 160);
  };

  useEffect(() => {
    if (loading) return;
    requestAnimationFrame(() => scrollToBottom(false));
  }, [loading, title]);

  useEffect(() => {
    if (loading) return;

    const el = scrollRef.current;
    if (!el) return;

    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;

    if (distanceFromBottom < 260) {
      requestAnimationFrame(() => scrollToBottom(true));
    } else {
      setShowDown(true);
    }
  }, [lastMessageId, loading]);

  return (
    <div className="h-screen flex flex-col min-h-0 bg-[hsl(var(--background))] rounded-none relative">
      <div className="h-[56px] px-3 flex items-center gap-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
        <Button variant="ghost" size="icon" className="text-[hsl(var(--primary-foreground))] rounded-none" onClick={onBack} title="Back">
          <ChevronLeft size={18} />
        </Button>

        <Avatar src={avatarPath || null} label={title} />

        <div className="min-w-0 flex-1">
          <div className="font-semibold truncate">{title}</div>
        </div>

        {isGroup ? (
          <Button
            variant="ghost"
            size="icon"
            className="text-[hsl(var(--primary-foreground))] rounded-none"
            onClick={() => setGroupManageOpen(true)}
            title="Manage group"
          >
            <Settings size={18} />
          </Button>
        ) : null}

        {onCloseApp ? (
          <Button variant="ghost" size="icon" className="text-[hsl(var(--primary-foreground))] rounded-none" onClick={onCloseApp} title="Close">
            <X size={18} />
          </Button>
        ) : null}
      </div>

      <div className="relative flex-1 min-h-0">
        <div ref={scrollRef} onScroll={updateDownState} className="h-full overflow-y-auto p-4 bg-[hsl(var(--muted))]">
          {loading ? (
            <div className="text-sm opacity-70">Loading...</div>
          ) : ordered.length === 0 ? (
            <div className="text-sm opacity-70">No messages yet</div>
          ) : (
            (() => {
              let prevDay = "";
              return ordered.map((m) => {
                const curDay = dayKey(m.created_at);
                const showDay = curDay !== prevDay;
                prevDay = curDay;

                const mine = !!meUid && m.sender_uid === meUid;

                return (
                  <React.Fragment key={m.message_id}>
                    {showDay ? (
                      <div className="sticky top-0 z-10 flex justify-center !mt-0 py-2 bg-[hsl(var(--muted))]">
                        <div className="px-3 py-1 text-xs border border-[hsl(var(--border))] bg-[hsl(var(--card))] opacity-80 rounded-none">
                          {fmtDay(m.created_at)}
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-4">
                      <MessageBubble
                        msg={m}
                        mine={mine}
                        isGroup={!!isGroup}
                        meUid={meUid}
                        uidLabel={uidLabel}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onReact={onReact}
                      />
                    </div>
                  </React.Fragment>
                );
              });
            })()
          )}

          <div ref={bottomRef} />
        </div>

        {showDown ? (
          <button
            type="button"
            onClick={() => {
              scrollToBottom(true);
              setShowDown(false);
            }}
            className="absolute bottom-4 right-5 z-20 w-10 h-10 rounded-full bg-[hsl(var(--accent))] text-white shadow-lg flex items-center justify-center hover:bg-green-600 transition-colors"
            title="Scroll to latest"
          >
            <ChevronDown size={22} />
          </button>
        ) : null}
      </div>

      <MessageComposer disabled={false} onSend={onSend} onSendFiles={onSendFiles} />

      <GroupManageDialog
        open={groupManageOpen}
        conv={conv || null}
        users={users || []}
        meUid={meUid}
        onClose={() => setGroupManageOpen(false)}
        onSaved={onGroupSaved}
      />
    </div>
  );
}