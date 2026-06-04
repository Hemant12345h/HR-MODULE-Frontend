// src/store/notifications.store.ts

import { create } from "zustand";

type NotifState = {
  unreadCount: number;
  lastReadId: number;
  chatUnreadCount: number;

  setUnreadCount: (count: number) => void;
  setLastReadId: (id: number) => void;
  setChatUnreadCount: (count: number) => void;

  refreshUnread: () => Promise<void>;
  markRead: (lastReadId: number) => Promise<void>;
};

export const useNotifStore = create<NotifState>((set) => ({
  unreadCount: 0,
  lastReadId: 0,
  chatUnreadCount: 0,

  setUnreadCount: (count: number) => {
    set({ unreadCount: Math.max(0, count || 0) });
  },

  setLastReadId: (id: number) => {
    set({ lastReadId: Math.max(0, id || 0) });
  },

  setChatUnreadCount: (count: number) => {
    set({ chatUnreadCount: Math.max(0, count || 0) });
  },

  // Notifications feature removed
  refreshUnread: async () => {
    return Promise.resolve();
  },

  // Notifications feature removed
  markRead: async (_lastReadId: number) => {
    return Promise.resolve();
  },
}));