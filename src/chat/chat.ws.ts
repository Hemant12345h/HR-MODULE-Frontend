// src\chat\chat.ws.ts

import { http } from "@/api/http";
import type { WsEvent } from "./types";

function wsBase(): string {
  const b = http.defaults.baseURL || "";
  try {
    const u = new URL(b);
    return u.origin.replace(/^http/, "ws");
  } catch {
    return window.location.origin.replace(/^http/, "ws");
  }
}

export function openChatWs(conversation_uuid: string) {
  const token = localStorage.getItem("token"); // or wherever
  const url = `${wsBase()}/api/chat/ws/${conversation_uuid}?token=${token}`;

  const ws = new WebSocket(url);

  // ws.onopen = () => console.log("WS connected");
  // ws.onerror = (e) => console.log("WS error", e);
  // ws.onclose = () => console.log("WS closed");

  const on = (fn: (evt: WsEvent) => void) => {
    ws.addEventListener("message", (e) => {
      try { fn(JSON.parse(String(e.data))); } catch {}
    });
  };

  return { ws, on };
}

