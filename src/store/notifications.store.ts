// src/store/notifications.store.ts
import { create } from "zustand";
import { http, unwrap } from "@/api/http";

type NotifBadge = { unreadCount: number; lastReadId: number; chatUnreadCount: number };

type NotifState = {
  unreadCount: number;
  lastReadId: number;
  chatUnreadCount: number;

  setChatUnreadCount: (count: number) => void;
  refreshUnread: () => Promise<void>;
  markRead: (lastReadId: number) => Promise<void>;
};

export const useNotifStore = create<NotifState>((set) => ({
  unreadCount: 0,
  lastReadId: 0,
  chatUnreadCount: 0,

  setChatUnreadCount: (count: number) => {
    set({ chatUnreadCount: Math.max(0, count || 0) });
  },

  refreshUnread: async () => {
    const data = unwrap<NotifBadge>(await http.get("/notifications/unread-count"));
    set({
      unreadCount: data.unreadCount || 0,
      lastReadId: data.lastReadId || 0,
      chatUnreadCount: data.chatUnreadCount || 0,
    });
  },

  markRead: async (lastReadId: number) => {
    if (!lastReadId || lastReadId <= 0) return;
    const data = unwrap<NotifBadge>(await http.put("/notifications/read", { lastReadId }));
    set({
      unreadCount: data.unreadCount || 0,
      lastReadId: data.lastReadId || 0,
      chatUnreadCount: data.chatUnreadCount || 0,
    });
  },
}));