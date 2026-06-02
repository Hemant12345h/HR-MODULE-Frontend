// src\chat\chat.api.ts

import { http, unwrap } from "@/api/http";
import type {
  ChatConversationListItem,
  ChatUserPick,
  MessageView,
  AttachmentView,
} from "./types";

import type { ChatMe, ChatConversationMember } from "./types";

export const chatApi = {
  listUsers: async (q = "") => {
    const res = await http.get("/chat/users", { params: { q } });
    return unwrap<{ users: ChatUserPick[] }>(res as any);
  },

  listConversations: async () => {
    const res = await http.get("/chat/conversations");
    return unwrap<ChatConversationListItem[]>(res as any);
  },

  me: async () => {
    const res = await http.get("/chat/me");
    return unwrap<ChatMe>(res as any);
  },

  createDM: async (other_uid: string) => {
    const res = await http.post("/chat/dm", { other_uid });
    return unwrap<{ conversation_uuid: string }>(res as any);
  },

  createGroup: async (
    name: string,
    member_uids: string[] = [],
    is_private = true,
  ) => {
    const res = await http.post("/chat/groups", {
      name,
      member_uids,
      is_private,
    });
    return unwrap<{ conversation_uuid: string }>(res as any);
  },

  addMembers: async (conversation_uuid: string, member_uids: string[]) => {
    const res = await http.post(
      `/chat/conversations/${conversation_uuid}/members`,
      { member_uids },
    );
    return unwrap<{ status: "ok" }>(res as any);
  },

  removeMember: async (conversation_uuid: string, uid: string) => {
    const res = await http.delete(
      `/chat/conversations/${conversation_uuid}/members/${uid}`,
    );
    return unwrap<{ status: "ok" }>(res as any);
  },

  listMessages: async (
    conversation_uuid: string,
    before_id?: number,
    limit = 50,
  ) => {
    const res = await http.get(
      `/chat/conversations/${conversation_uuid}/messages`,
      {
        params: { before_id, limit },
      },
    );
    return unwrap<MessageView[]>(res as any);
  },

  sendMessage: async (
    conversation_uuid: string,
    payload: {
      text?: string | null;
      client_msg_id?: string;
      reply_to_message_id?: number | null;
    },
  ) => {
    const res = await http.post(
      `/chat/conversations/${conversation_uuid}/messages`,
      payload,
    );
    return unwrap<MessageView>(res as any);
  },

  editMessage: async (message_id: number, text: string) => {
    const res = await http.put(`/chat/messages/${message_id}`, { text });
    return unwrap<MessageView>(res as any);
  },

  deleteMessage: async (message_id: number) => {
    const res = await http.delete(`/chat/messages/${message_id}`);
    return unwrap<{ status: "ok" }>(res as any);
  },

  setRead: async (conversation_uuid: string, last_read_message_id: number) => {
    const res = await http.post(
      `/chat/conversations/${conversation_uuid}/read`,
      { last_read_message_id },
    );
    return unwrap<{ status: "ok" }>(res as any);
  },

  addReaction: async (message_id: number, emoji: string) => {
    const res = await http.post(`/chat/messages/${message_id}/reactions`, {
      emoji,
    });
    return unwrap<{ status: "ok" }>(res as any);
  },

  removeReaction: async (message_id: number, emoji: string) => {
    const res = await http.delete(`/chat/messages/${message_id}/reactions`, {
      data: { emoji },
    });
    return unwrap<{ status: "ok" }>(res as any);
  },

  uploadAttachment: async (message_id: number, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("mime_type", file.type || "application/octet-stream");

    const res = await http.post(`/chat/messages/${message_id}/attachments`, fd);
    return unwrap<AttachmentView>(res as any);
  },

  listMembers: async (conversation_uuid: string) => {
    const res = await http.get(
      `/chat/conversations/${conversation_uuid}/members`,
    );
    return unwrap<ChatConversationMember[]>(res as any);
  },
};
