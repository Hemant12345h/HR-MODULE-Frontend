// src/chat/useChat.ts
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import type { ChatConversationListItem, ChatUserPick, MessageView, WsEvent, ChatMe } from "./types";
import { chatApi } from "./chat.api";
import { openChatWs } from "./chat.ws";
import { apiErrMsg } from "@/api/http";

function byIdDesc(a: MessageView, b: MessageView) {
  return b.message_id - a.message_id;
}

function mergeMessage(list: MessageView[], m: MessageView) {
  const idx = list.findIndex((x) => x.message_id === m.message_id);
  if (idx >= 0) {
    const copy = list.slice();
    copy[idx] = { ...copy[idx], ...m };
    return copy.sort(byIdDesc);
  }
  return [m, ...list].sort(byIdDesc);
}

function applyReaction(prev: MessageView[], message_id: number, emoji: string, uid: string, add: boolean) {
  return prev.map((m) => {
    if (m.message_id !== message_id) return m;

    const reactions = [...(m.reactions || [])];
    const idx = reactions.findIndex((r) => r.emoji === emoji);

    if (add) {
      if (idx >= 0) {
        const users = reactions[idx].users.includes(uid) ? reactions[idx].users : [...reactions[idx].users, uid];
        reactions[idx] = { ...reactions[idx], users };
      } else {
        reactions.push({ emoji, users: [uid] });
      }
    } else if (idx >= 0) {
      const users = reactions[idx].users.filter((x) => x !== uid);
      if (users.length === 0) reactions.splice(idx, 1);
      else reactions[idx] = { ...reactions[idx], users };
    }

    return { ...m, reactions };
  });
}

export function useChat() {
  const [users, setUsers] = useState<ChatUserPick[]>([]);
  const [conversations, setConversations] = useState<ChatConversationListItem[]>([]);
  const [activeConv, setActiveConv] = useState<ChatConversationListItem | null>(null);

  const [messages, setMessages] = useState<MessageView[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  const [me, setMe] = useState<ChatMe | null>(null);
  const meUid = me?.uid || "";

  const uidLabel = useMemo(() => {
    const m = new Map<string, string>();

    if (me?.uid) m.set(me.uid, me.display_name || me.email || me.uid);

    for (const u of users) {
      m.set(u.uid, u.display_name || u.email || u.uid);
    }

    return (uid: string) => m.get(uid) || uid;
  }, [users, me]);

  const wsRef = useRef<WebSocket | null>(null);
  const messagesRef = useRef<MessageView[]>([]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const refreshConversations = useCallback(async (silent = false) => {
    if (!silent) setLoadingConvs(true);

    try {
      const list = await chatApi.listConversations();
      setConversations(list);
      return list;
    } catch (e) {
      if (!silent) toast.error(apiErrMsg(e));
      return [];
    } finally {
      if (!silent) setLoadingConvs(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      refreshConversations(true);
    }, 5000);

    return () => window.clearInterval(id);
  }, [refreshConversations]);

  const searchUsers = useCallback(async (q: string) => {
    try {
      const out = await chatApi.listUsers(q);
      setUsers(out.users || []);
    } catch (e) {
      toast.error(apiErrMsg(e));
    }
  }, []);

  const openConversation = useCallback(
    async (c: ChatConversationListItem) => {
      setActiveConv(c);
      localStorage.setItem("chat_active_conversation_uuid", c.conversation_uuid);

      setMessages([]);
      setLoadingMsgs(true);

      try {
        wsRef.current?.close();
      } catch {}
      wsRef.current = null;

      try {
        const list = await chatApi.listMessages(c.conversation_uuid, undefined, 50);
        setMessages(list.sort(byIdDesc));

        const newest = list[0]?.message_id;
        if (newest) {
          chatApi
            .setRead(c.conversation_uuid, newest)
            .then(() => refreshConversations(true))
            .catch(() => {});
        }
      } catch (e: any) {
        toast.error(e?.message || "Failed to load messages");
      } finally {
        setLoadingMsgs(false);
      }

      const { ws, on } = openChatWs(c.conversation_uuid);
      wsRef.current = ws;

      on((evt: WsEvent) => {
        const t = evt.type;
        const d: any = evt.data;

        if (t === "message:new") {
          setMessages((prev) => mergeMessage(prev, d as MessageView));

          if (d?.message_id) {
            chatApi
              .setRead(c.conversation_uuid, d.message_id)
              .then(() => refreshConversations(true))
              .catch(() => {});
          } else {
            refreshConversations(true);
          }
        }

        if (t === "message:edit") {
          setMessages((prev) => mergeMessage(prev, d as MessageView));
          refreshConversations(true);
        }

        if (t === "message:delete") {
          setMessages((prev) =>
            prev.map((m) =>
              m.message_id === d?.message_id ? { ...m, deleted_at: new Date().toISOString() } : m,
            ),
          );
          refreshConversations(true);
        }

        if (t === "attachment:add") {
          const mid = d?.message_id;
          const att = d?.attachment;

          if (mid && att) {
            setMessages((prev) =>
              prev.map((m) => (m.message_id === mid ? { ...m, attachments: [...(m.attachments || []), att] } : m)),
            );
          }

          refreshConversations(true);
        }

        if (t === "reaction:add" || t === "reaction:remove") {
          const { message_id, emoji, uid } = d || {};
          if (!message_id || !emoji || !uid) return;

          setMessages((prev) => applyReaction(prev, message_id, emoji, uid, t === "reaction:add"));
        }
      });
    },
    [refreshConversations],
  );

  useEffect(() => {
    refreshConversations();
    searchUsers("");

    return () => {
      localStorage.removeItem("chat_active_conversation_uuid");

      try {
        wsRef.current?.close();
      } catch {}
    };
  }, [refreshConversations, searchUsers]);

  useEffect(() => {
    (async () => {
      try {
        const out = await chatApi.me();
        if (out?.uid) setMe(out);
      } catch {}
    })();
  }, []);

  const api = useMemo(() => {
    return {
      refreshConversations,
      searchUsers,
      setActiveConv,
      openConversation,

      sendMessage: async (text: string, opts?: { reply_to_message_id?: number | null }) => {
        if (!activeConv) return;

        const client_msg_id = crypto.randomUUID();
        const payload = {
          text,
          client_msg_id,
          reply_to_message_id: opts?.reply_to_message_id ?? null,
        };

        const m = await chatApi.sendMessage(activeConv.conversation_uuid, payload);
        setMessages((prev) => mergeMessage(prev, m));

        chatApi
          .setRead(activeConv.conversation_uuid, m.message_id)
          .then(() => refreshConversations(true))
          .catch(() => {});
      },

      sendAttachmentOnly: async (files: File[]) => {
        if (!activeConv || files.length === 0) return;

        const m = await chatApi.sendMessage(activeConv.conversation_uuid, { text: null });
        setMessages((prev) => mergeMessage(prev, m));

        for (const f of files) await chatApi.uploadAttachment(m.message_id, f);

        refreshConversations(true);
      },

      editMessage: async (message_id: number, text: string) => {
        const m = await chatApi.editMessage(message_id, text);
        setMessages((prev) => mergeMessage(prev, m));
        refreshConversations(true);
      },

      deleteMessage: async (message_id: number) => {
        await chatApi.deleteMessage(message_id);

        setMessages((prev) =>
          prev.map((m) => (m.message_id === message_id ? { ...m, deleted_at: new Date().toISOString() } : m)),
        );

        refreshConversations(true);
      },

      addReaction: async (message_id: number, emoji: string) => {
        if (!meUid) return;

        const cur = messagesRef.current.find((m) => m.message_id === message_id);
        const already = !!cur?.reactions?.some((r) => r.emoji === emoji && r.users.includes(meUid));

        setMessages((prev) => applyReaction(prev, message_id, emoji, meUid, !already));

        try {
          if (already) await chatApi.removeReaction(message_id, emoji);
          else await chatApi.addReaction(message_id, emoji);
        } catch (e) {
          toast.error(apiErrMsg(e));
        }
      },

      createDM: async (other_uid: string) => {
        const { conversation_uuid } = await chatApi.createDM(other_uid);
        const list = await refreshConversations();
        const found = list.find((c) => c.conversation_uuid === conversation_uuid);
        if (found) await openConversation(found);
      },

      createGroup: async (name: string, member_uids: string[]) => {
        const { conversation_uuid } = await chatApi.createGroup(name, member_uids, true);
        const list = await refreshConversations();
        const found = list.find((c) => c.conversation_uuid === conversation_uuid);
        if (found) await openConversation(found);
      },
    };
  }, [activeConv, openConversation, refreshConversations, searchUsers, meUid]);

  return {
    users,
    conversations,
    activeConv,
    messages,
    loadingConvs,
    loadingMsgs,
    api,
    meUid,
    me,
    uidLabel,
  };
}