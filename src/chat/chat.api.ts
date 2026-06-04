// src/chat/chat.api.ts

import type {
  ChatConversationListItem,
  ChatUserPick,
  MessageView,
  AttachmentView,
} from "./types";

import type { ChatMe, ChatConversationMember } from "./types";

export const chatApi = {
  listUsers: async (_q = "") => {
    return { users: [] as ChatUserPick[] };
  },

  listConversations: async () => {
    return [] as ChatConversationListItem[];
  },

  me: async () => {
    return {
      uid: "",
      full_name: "",
      email: "",
    } as ChatMe;
  },

  createDM: async (_other_uid: string) => {
    return { conversation_uuid: "" };
  },

  createGroup: async (
    _name: string,
    _member_uids: string[] = [],
    _is_private = true,
  ) => {
    return { conversation_uuid: "" };
  },

  addMembers: async (
    _conversation_uuid: string,
    _member_uids: string[],
  ) => {
    return { status: "ok" as const };
  },

  removeMember: async (
    _conversation_uuid: string,
    _uid: string,
  ) => {
    return { status: "ok" as const };
  },

  listMessages: async (
    _conversation_uuid: string,
    _before_id?: number,
    _limit = 50,
  ) => {
    return [] as MessageView[];
  },

  sendMessage: async (
    _conversation_uuid: string,
    _payload: {
      text?: string | null;
      client_msg_id?: string;
      reply_to_message_id?: number | null;
    },
  ) => {
    return {} as MessageView;
  },

  editMessage: async (
    _message_id: number,
    _text: string,
  ) => {
    return {} as MessageView;
  },

  deleteMessage: async (_message_id: number) => {
    return { status: "ok" as const };
  },

  setRead: async (
    _conversation_uuid: string,
    _last_read_message_id: number,
  ) => {
    return { status: "ok" as const };
  },

  addReaction: async (
    _message_id: number,
    _emoji: string,
  ) => {
    return { status: "ok" as const };
  },

  removeReaction: async (
    _message_id: number,
    _emoji: string,
  ) => {
    return { status: "ok" as const };
  },

  uploadAttachment: async (
    _message_id: number,
    _file: File,
  ) => {
    return {} as AttachmentView;
  },

  listMembers: async (_conversation_uuid: string) => {
    return [] as ChatConversationMember[];
  },
};