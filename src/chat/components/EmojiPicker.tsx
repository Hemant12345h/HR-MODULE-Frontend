// src/chat/components/EmojiPicker.tsx
import React from "react";

const EMOJIS = ["😀", "😁", "😂", "🤣", "😅", "😊", "😍", "😘", "🤔", "😎", "😭", "👍", "🙏"];

export default function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <div className="grid grid-cols-7 gap-1 max-w-[280px] p-2 shadow-md border border-[hsl(var(--border))] bg-[hsl(var(--card))] rounded-none">
      {EMOJIS.map((e) => (
        <button key={e} className="text-lg hover:scale-110 transition-transform" onClick={() => onPick(e)} type="button">
          {e}
        </button>
      ))}
    </div>
  );
}
