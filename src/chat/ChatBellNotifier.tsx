// src/chat/ChatBellNotifier.tsx
import { useEffect, useRef } from "react";
import { chatApi } from "./chat.api";
import { useNotifStore } from "@/store/notifications.store";

const BELL_URL = "/assets/bell.wav";

export default function ChatBellNotifier() {
  const prevUnreadRef = useRef<Map<string, number>>(new Map());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const setChatUnreadCount = useNotifStore((s: any) => s.setChatUnreadCount);

  useEffect(() => {
    audioRef.current = new Audio(BELL_URL);
    audioRef.current.preload = "auto";
  }, []);

  useEffect(() => {
    let alive = true;

    const checkUnread = async () => {
      try {
        const list = await chatApi.listConversations();
        if (!alive) return;

        const activeConv = localStorage.getItem("chat_active_conversation_uuid") || "";
        const prevMap = prevUnreadRef.current;

        let totalUnread = 0;
        let shouldRing = false;

        for (const c of list) {
          const id = c.conversation_uuid;
          const nowUnread = c.unread_count || 0;
          const prevUnread = prevMap.get(id);

          totalUnread += nowUnread;

          if (prevUnread !== undefined && nowUnread > prevUnread && id !== activeConv) {
            shouldRing = true;
          }

          prevMap.set(id, nowUnread);
        }

        setChatUnreadCount?.(totalUnread);

        if (shouldRing) {
          audioRef.current?.play().catch(() => {});
        }
      } catch {}
    };

    checkUnread();
    const id = window.setInterval(checkUnread, 5000);

    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [setChatUnreadCount]);

  return null;
}