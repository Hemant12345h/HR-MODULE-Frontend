// src/chat/components/GroupManageDialog.tsx
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { chatApi } from "../chat.api";
import type {
  ChatConversationListItem,
  ChatConversationMember,
  ChatUserPick,
} from "../types";
import { apiErrMsg } from "@/api/http";

const FILES_BASE =
  (import.meta as any).env?.VITE_FILES_BASE_URL?.toString().trim?.() || "";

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

export default function GroupManageDialog({
  open,
  conv,
  users,
  meUid,
  onClose,
  onSaved,
}: {
  open: boolean;
  conv: ChatConversationListItem | null;
  users: ChatUserPick[];
  meUid: string;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [members, setMembers] = useState<ChatConversationMember[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (!open || !conv?.conversation_uuid) return;

    let alive = true;

    (async () => {
      setLoading(true);
      try {
        const out = await chatApi.listMembers(conv.conversation_uuid);
        if (!alive) return;

        setMembers(out || []);
        setSelected((out || []).map((m) => m.uid));
      } catch (e) {
        toast.error(apiErrMsg(e));
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [open, conv?.conversation_uuid]);

  const originalSet = useMemo(
    () => new Set(members.map((m) => m.uid)),
    [members],
  );

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();

    return users
      .filter((u) => {
        const label = u.display_name || u.email || u.uid;
        return (
          !t ||
          label.toLowerCase().includes(t) ||
          u.email.toLowerCase().includes(t)
        );
      })
      .sort((a, b) => {
        const ac = selected.includes(a.uid) ? 0 : 1;
        const bc = selected.includes(b.uid) ? 0 : 1;
        if (ac !== bc) return ac - bc;
        return (a.display_name || a.email).localeCompare(
          b.display_name || b.email,
        );
      });
  }, [users, q, selected]);

  const save = async () => {
    if (!conv?.conversation_uuid) return;

    const selectedSet = new Set(selected);

    const toAdd = selected.filter((uid) => !originalSet.has(uid));
    const toRemove = [...originalSet].filter(
      (uid) => !selectedSet.has(uid) && uid !== meUid,
    );

    setSaving(true);
    try {
      if (toAdd.length > 0) {
        await chatApi.addMembers(conv.conversation_uuid, toAdd);
      }

      for (const uid of toRemove) {
        await chatApi.removeMember(conv.conversation_uuid, uid);
      }

      toast.success("Group members updated");
      onSaved?.();
      onClose();
    } catch (e) {
      toast.error(apiErrMsg(e));
    } finally {
      setSaving(false);
    }
  };

  if (!open || !conv) return null;

  return (
    <div className="absolute inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-xl rounded-none">
        <div className="p-4 border-b border-[hsl(var(--border))]">
          <div className="font-semibold">Manage Group Members</div>
          <div className="text-xs opacity-70 mt-1">
            {conv.group_name || conv.title || "Group"}
          </div>
        </div>

        <div className="p-4">
          <Input
            className="rounded-none"
            placeholder="Search users..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <div className="mt-3 text-xs opacity-70">
            Selected: <span className="font-semibold">{selected.length}</span>
          </div>

          <div className="mt-2 max-h-[420px] overflow-y-auto border border-[hsl(var(--border))] rounded-none">
            {loading ? (
              <div className="p-3 text-sm opacity-70">Loading...</div>
            ) : (
              list.map((u) => {
                const checked = selected.includes(u.uid);
                const label = u.display_name || u.email;
                const isMe = u.uid === meUid;

                return (
                  <button
                    key={u.uid}
                    type="button"
                    disabled={isMe}
                    className={`w-full text-left p-3 flex items-center gap-3 hover:bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))] last:border-b-0 rounded-none ${
                      checked ? "bg-[hsl(var(--muted))]" : ""
                    } ${isMe ? "opacity-70 cursor-not-allowed" : ""}`}
                    onClick={() => {
                      if (isMe) return;
                      setSelected((prev) =>
                        prev.includes(u.uid)
                          ? prev.filter((x) => x !== u.uid)
                          : [...prev, u.uid],
                      );
                    }}
                  >
                    <Avatar src={u.photo_path || null} label={label} />

                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">
                        {label} {isMe ? "(You)" : ""}
                      </div>
                      <div className="text-xs opacity-70 truncate">
                        {u.email}
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isMe}
                      readOnly
                      className="h-4 w-4 shrink-0 accent-[hsl(var(--accent))]"
                    />
                  </button>
                );
              })
            )}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="outline"
              className="rounded-none"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              className="rounded-none"
              onClick={save}
              disabled={saving || loading}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
