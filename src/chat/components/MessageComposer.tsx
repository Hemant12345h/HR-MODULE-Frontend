// src/chat/components/MessageComposer.tsx
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Send, Smile, Image as ImageIcon, Paperclip, MoreVertical } from "lucide-react";
import EmojiPicker from "./EmojiPicker";

const FILE_ACCEPT =
  "application/pdf,.pdf,.doc,.docx,.xls,.xlsx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export default function MessageComposer({
  disabled,
  onSend,
  onSendFiles,
}: {
  disabled?: boolean;
  onSend: (text: string) => void;
  onSendFiles: (files: File[]) => void;
}) {
  const [text, setText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = "0px";
    const lineHeight = 22;
    const maxHeight = lineHeight * 5;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  };

  useEffect(() => {
    resizeTextarea();
  }, [text]);

  useEffect(() => {
    if (!menuOpen && !showEmoji) return;

    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
        setShowEmoji(false);
      }
    };

    document.addEventListener("mousedown", onDown, true);
    return () => document.removeEventListener("mousedown", onDown, true);
  }, [menuOpen, showEmoji]);

  const send = () => {
    const v = text.trim();
    if (!v || disabled) return;
    onSend(v);
    setText("");
    requestAnimationFrame(resizeTextarea);
  };

  const pickFiles = (accept: string) => {
    if (!fileRef.current) return;
    fileRef.current.accept = accept;
    fileRef.current.click();
    setMenuOpen(false);
  };

  return (
    <div
      ref={wrapRef}
      className="min-h-[70px] flex items-end gap-2 px-4 py-3 relative bg-[hsl(var(--card))] border-t border-[hsl(var(--border))]"
    >
      <Button
        variant="ghost"
        size="icon"
        className="text-[hsl(var(--muted-foreground))] rounded-none shrink-0"
        disabled={disabled}
        onClick={() => {
          setMenuOpen((v) => !v);
          setShowEmoji(false);
        }}
      >
        <MoreVertical size={18} />
      </Button>

      {menuOpen && (
        <div className="absolute bottom-16 left-4 z-50 w-44 border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-lg rounded-none p-2">
          <button
            type="button"
            className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[hsl(var(--muted))] rounded-none"
            onClick={() => {
              setShowEmoji((v) => !v);
            }}
          >
            <Smile size={16} />
            Emoji
          </button>

          <button
            type="button"
            className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[hsl(var(--muted))] rounded-none"
            onClick={() => pickFiles("image/*")}
          >
            <ImageIcon size={16} />
            Image
          </button>

          <button
            type="button"
            className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[hsl(var(--muted))] rounded-none"
            onClick={() => pickFiles(FILE_ACCEPT)}
          >
            <Paperclip size={16} />
            File
          </button>
        </div>
      )}

      {showEmoji && (
        <div className="absolute bottom-16 left-52 z-50" onClick={(e) => e.stopPropagation()}>
          <EmojiPicker
            onPick={(e) => {
              setText((p) => p + e);
              setShowEmoji(false);
              setMenuOpen(false);
            }}
          />
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        hidden
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = "";
          if (files.length) onSendFiles(files);
        }}
      />

      <textarea
        ref={textareaRef}
        placeholder={disabled ? "Select a chat..." : "Type a message..."}
        value={text}
        disabled={disabled}
        rows={1}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        className="
          flex-1 resize-none min-h-[40px] max-h-[110px]
          bg-[hsl(var(--background))]
          text-[hsl(var(--foreground))]
          border border-[hsl(var(--input))]
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]
          rounded-none px-3 py-2 text-sm
        "
      />

      <Button
        onClick={send}
        disabled={disabled || !text.trim()}
        className="shrink-0 bg-[hsl(var(--accent))] hover:bg-green-600 text-white rounded-none h-10 w-10 px-0"
      >
        <Send size={16} className="text-white" />
      </Button>
    </div>
  );
}