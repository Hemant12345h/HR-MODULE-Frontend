// src\chat\types.ts

export type ChatConversationType = "dm" | "group";

export interface ChatUserPick {
  uid: string;
  display_name?: string | null;
  email: string;
  employee_code?: string | null;
  phone?: string | null;
  photo_path?: string | null;
}

export interface ChatConversationListItem {
  conversation_uuid: string;
  type: ChatConversationType;

  title?: string | null;
  group_name?: string | null;
  avatar_file_id?: string | null;

  other_uid?: string | null;
  other_display_name?: string | null;
  other_photo_path?: string | null;

  last_message_id?: number | null;
  last_message_at?: string | null;
  last_message_text?: string | null;
  last_sender_uid?: string | null;

  unread_count: number;
  pinned: boolean;
  muted: boolean;

  updated_at: string;
}

export interface ReactionView {
  emoji: string;
  users: string[];
}

export interface AttachmentView {
  attachment_uuid: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  path?: string | null;
  width?: number | null;
  height?: number | null;
  created_at: string;
}

export interface MessageView {
  message_id: number;
  conversation_uuid: string;
  sender_uid: string;
  sender_name?: string | null;

  text?: string | null;
  body_type: "text" | "system";
  client_msg_id?: string | null;
  reply_to_message_id?: number | null;

  created_at: string;
  edited_at?: string | null;
  deleted_at?: string | null;

  reactions?: ReactionView[];
  attachments?: AttachmentView[];
}

export interface WsEvent<T = any> {
  type: string;
  data: T;
}


export interface ChatMe {
  uid: string;
  display_name?: string | null;
  email: string;
  photo_path?: string | null;
}


export interface ChatConversationMember {
  uid: string;
  display_name?: string | null;
  email: string;
  photo_path?: string | null;
  role: string;
}

