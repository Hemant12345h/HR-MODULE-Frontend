// src/chat/components/ChatShell.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Plus, Search, ArrowLeft } from "lucide-react";
import { useChat } from "../useChat";
import CreateGroupDialog from "./CreateGroupDialog";
import ChatThread from "./ChatThread";
import ChatList, { type ChatListItem } from "./ChatList";

export default function ChatShell({ onCloseApp }: { onCloseApp?: () => void }) {
  const {
    users,
    conversations,
    activeConv,
    messages,
    loadingConvs,
    loadingMsgs,
    api,
    meUid,
    uidLabel,
  } = useChat();

  const [view, setView] = useState<"list" | "chat">("list");
  const [q, setQ] = useState("");
  const [groupOpen, setGroupOpen] = useState(false);

  useEffect(() => {
    api.searchUsers("");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const items = useMemo((): ChatListItem[] => {
    const dmByOther = new Map<string, boolean>();
    for (const c of conversations) {
      if (c.type === "dm" && c.other_uid) dmByOther.set(c.other_uid, true);
    }

    const convItems: ChatListItem[] = conversations.map((c) => ({
      kind: "conv",
      key: `c:${c.conversation_uuid}`,
      label:
        c.type === "group"
          ? c.group_name || c.title || "Group"
          : c.other_display_name || c.other_uid || "DM",
      sub:
        (c.last_message_text && c.last_message_text.trim()) ||
        (c.type === "dm" ? "Tap to chat" : "Tap to open"),
      unread: c.unread_count || 0,
      lastAt: c.last_message_at || c.updated_at || null,
      avatarPath: c.type === "dm" ? c.other_photo_path || null : null,
      conv: c,
    }));

    const userItems: ChatListItem[] = users
      .filter((u) => !dmByOther.get(u.uid))
      .map((u) => ({
        kind: "user",
        key: `u:${u.uid}`,
        label: u.display_name || u.email,
        sub: u.email,
        unread: 0,
        lastAt: null,
        avatarPath: u.photo_path || null,
        user: u,
      }));

    const all = [...convItems, ...userItems];

    const t = q.trim().toLowerCase();
    const filtered = !t
      ? all
      : all.filter(
          (x) =>
            (x.label || "").toLowerCase().includes(t) ||
            (x.sub || "").toLowerCase().includes(t),
        );

    filtered.sort((a, b) => {
      const au = a.unread || 0;
      const bu = b.unread || 0;
      if (au !== bu) return bu - au;

      const at = a.lastAt ? Date.parse(a.lastAt) : 0;
      const bt = b.lastAt ? Date.parse(b.lastAt) : 0;
      if (at !== bt) return bt - at;

      return (a.label || "").localeCompare(b.label || "", undefined, {
        sensitivity: "base",
      });
    });

    return filtered;
  }, [conversations, users, q]);

  const chatTitle = useMemo(() => {
    if (!activeConv) return "Chat";
    if (activeConv.type === "group")
      return activeConv.group_name || activeConv.title || "Group";
    return activeConv.other_display_name || activeConv.other_uid || "Chat";
  }, [activeConv]);

  const chatAvatar = useMemo(() => {
    if (!activeConv) return null;
    if (activeConv.type === "dm") return activeConv.other_photo_path || null;
    return null;
  }, [activeConv]);

  return (
    <div className="h-screen w-full flex flex-col bg-[hsl(var(--background))] rounded-none">
      {view === "list" ? (
        <>
          {/* Header */}
          <div className="h-[56px] px-4 flex items-center justify-between bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
            <div className="font-semibold">Chat</div>

            <div className="flex items-center gap-2">
              {groupOpen ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[hsl(var(--primary-foreground))] rounded-none"
                  onClick={() => setGroupOpen(false)}
                  title="Back"
                >
                  <ArrowLeft size={18} />
                </Button>
              ) : null}

              {onCloseApp ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[hsl(var(--primary-foreground))] rounded-none"
                  onClick={onCloseApp}
                >
                  <X size={18} />
                </Button>
              ) : null}
            </div>
          </div>

          {/* Top bar */}
          {!groupOpen ? (
            <div className="p-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
                  />
                  <Input
                    className="pl-9 rounded-none"
                    placeholder="Search groups or users..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  className="rounded-none w-10 px-0"
                  onClick={() => setGroupOpen(true)}
                  title="Create group"
                >
                  <Plus size={18} />
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
              <div className="font-semibold">Create Group</div>
              <div className="text-xs opacity-70 mt-1">
                Fill details below and create.
              </div>
            </div>
          )}

          {/* Body */}
          <div className="flex-1 min-h-0 overflow-y-auto bg-[hsl(var(--background))]">
            {groupOpen ? (
              <div className="p-2">
                <CreateGroupDialog
                  open={true}
                  onClose={() => setGroupOpen(false)}
                  users={users}
                  onCreate={(name, member_uids) => {
                    api.createGroup(name, member_uids);
                    setGroupOpen(false);
                    setView("chat");
                  }}
                />
              </div>
            ) : (
              <ChatList
                items={items}
                loading={loadingConvs}
                onPickConv={(c) => {
                  api.openConversation(c);
                  setView("chat");
                }}
                onPickUser={(u) => {
                  api.createDM(u.uid);
                  setView("chat");
                }}
              />
            )}
          </div>
        </>
      ) : (
        <ChatThread
          meUid={meUid}
          uidLabel={uidLabel}
          title={chatTitle}
          avatarPath={chatAvatar}
          isGroup={activeConv?.type === "group"}
          messages={messages}
          loading={loadingMsgs}
          onBack={() => setView("list")}
          onCloseApp={onCloseApp}
          onSend={(t) => api.sendMessage(t)}
          onSendFiles={(files) => api.sendAttachmentOnly(files)}
          onEdit={(m) => {
            const text = prompt("Edit message", m.text || "");
            if (text != null) api.editMessage(m.message_id, text);
          }}
          onDelete={(m) => api.deleteMessage(m.message_id)}
          onReact={(m, e) => api.addReaction(m.message_id, e)}
          conv={activeConv}
          users={users}
          onGroupSaved={() => {
            api.refreshConversations(true);
          }}
        />
      )}
    </div>
  );
}
