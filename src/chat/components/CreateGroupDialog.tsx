// src/chat/components/CreateGroupDialog.tsx
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChatUserPick } from "../types";

const FILES_BASE = (import.meta as any).env?.VITE_FILES_BASE_URL?.toString().trim?.() || "";

function joinUrl(base: string, path?: string | null) {
  const b = String(base || "").replace(/\/+$/, "");
  const p = String(path || "").trim();
  if (!b || !p) return p || "";
  return p.startsWith("/") ? `${b}${p}` : `${b}/${p}`;
}

function Avatar({ src, label }: { src?: string | null; label: string }) {
  const initial = (label || "?").trim().charAt(0).toUpperCase();
  const url = src ? joinUrl(FILES_BASE, src) : "";
  return (
    <div className="w-9 h-9 border border-[hsl(var(--border))] bg-[hsl(var(--muted))] flex items-center justify-center overflow-hidden rounded-none shrink-0">
      {url ? (
        <img
          src={url}
          alt={label}
          className="w-full h-full object-cover"
          onError={(e) => ((e.currentTarget as any).style.display = "none")}
        />
      ) : (
        <span className="text-xs font-semibold opacity-80">{initial}</span>
      )}
    </div>
  );
}

export default function CreateGroupDialog({
  open,
  onClose,
  users,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  users: ChatUserPick[];
  onCreate: (name: string, member_uids: string[]) => void;
}) {
  const [name, setName] = useState("");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return users;
    return users.filter((u) => (u.display_name || u.email).toLowerCase().includes(t));
  }, [q, users]);

  if (!open) return null;

  return (
    <div className="border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-sm p-4 rounded-none">
      <div className="mt-1 space-y-2">
        <Input className="rounded-none" placeholder="Group name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input className="rounded-none" placeholder="Search users..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="mt-3 text-xs opacity-70">
        Selected: <span className="font-semibold">{selected.length}</span>
      </div>

      <div className="mt-2 max-h-[340px] overflow-y-auto border border-[hsl(var(--border))] rounded-none">
        {list.map((u) => {
          const checked = selected.includes(u.uid);
          const label = u.display_name || u.email;

          return (
            <button
              key={u.uid}
              type="button"
              className={`w-full text-left p-3 flex items-center gap-3 hover:bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))] last:border-b-0 rounded-none ${
                checked ? "bg-[hsl(var(--muted))]" : ""
              }`}
              onClick={() => setSelected((prev) => (prev.includes(u.uid) ? prev.filter((x) => x !== u.uid) : [...prev, u.uid]))}
            >
              <Avatar src={u.photo_path || null} label={label} />

              <div className="min-w-0 flex-1">
                <div className="font-medium truncate">{label}</div>
                <div className="text-xs opacity-70 truncate">{u.email}</div>
              </div>

              <div className="text-xs opacity-70 shrink-0">{checked ? "Selected" : ""}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <Button
          variant="outline"
          className="rounded-none"
          onClick={() => {
            setName("");
            setQ("");
            setSelected([]);
            onClose();
          }}
        >
          Cancel
        </Button>
        <Button
          className="rounded-none"
          onClick={() => {
            const n = name.trim();
            if (!n) return;
            onCreate(n, selected);
            setName("");
            setQ("");
            setSelected([]);
          }}
        >
          Create
        </Button>
      </div>
    </div>
  );
}
