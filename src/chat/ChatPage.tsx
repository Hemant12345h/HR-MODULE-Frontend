// src\chat\ChatPage.tsx

import React from "react";
import ChatShell from "./components/ChatShell";

export default function ChatPage() {
  return (
    <div className="p-4 h-[calc(100vh-80px)]">
      <ChatShell />
    </div>
  );
}
