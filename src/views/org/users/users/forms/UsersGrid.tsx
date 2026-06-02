// src\views\org\users\users\forms\UsersGrid.tsx

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import SearchInput from "@/compos/other/SearchInput";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { toast } from "react-toastify";
import {
  MailPlus,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  Activity,
  IdCard,
} from "lucide-react";

import ResponsiveDataTable, {
  type RdtColumn,
  type RdtAction,
} from "@/compos/other/ResponsiveDataTable";
import { http, unwrap, apiErrMsg } from "@/api/http";
import type { UserStatus, UserView } from "../users.types";

export const formMeta = {
  title: "User Directory",
  subtitle: "Manage users. Actions require a reason for audit.",
};

const API_PREFIX = "/org";

/* ---------------- small http helpers ---------------- */

async function get<T>(url: string, config?: any) {
  try {
    const res = await http.get(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function post<T>(url: string, data?: any) {
  try {
    const res = await http.post(url, data);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}
async function delReq<T>(url: string, config?: any) {
  try {
    const res = await http.delete(url, config);
    return unwrap<T>(res as any);
  } catch (e) {
    throw new Error(apiErrMsg(e));
  }
}

/* ---------------- APIs ---------------- */

async function listUsers(): Promise<UserView[]> {
  return get<UserView[]>(`${API_PREFIX}/users`);
}

async function changeStatus(uid: string, status: UserStatus, remarks: string) {
  return post<any>(`${API_PREFIX}/users/${encodeURIComponent(uid)}/status`, {
    status,
    remarks,
  });
}

async function resendJoinEmail(uid: string) {
  return post<any>(
    `${API_PREFIX}/users/${encodeURIComponent(uid)}/resend-join-email`,
    {},
  );
}

async function deleteUser(uid: string, remarks: string) {
  return delReq<any>(`${API_PREFIX}/users/${encodeURIComponent(uid)}`, {
    data: { remarks },
  });
}

/* ---------------- UI helpers ---------------- */

function toneStatus(s: string) {
  const v = (s || "").toLowerCase();
  if (v === "active") return "border-green-600 text-green-700 bg-green-500/5";
  if (v === "inactive") return "border-red-600 text-red-700 bg-red-500/5";
  return "border-[hsl(var(--border))] text-muted-foreground bg-[hsl(var(--card))]";
}

function yesNo(v: boolean) {
  return v ? "YES" : "NO";
}

type Props = {
  onRowAction: (action: string, row: UserView) => void;
  selectedRow: UserView | null;

  onAddUser?: () => void;
  onOpenLogs?: (uid: string) => void;
};

export default function UsersGrid({
  onRowAction,
  selectedRow,
  onAddUser,
  onOpenLogs,
}: Props) {
  const [rows, setRows] = useState<UserView[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const reqSeq = useRef(0);

  const load = async () => {
    const seq = ++reqSeq.current;
    try {
      setLoading(true);
      const list = await listUsers();
      if (seq !== reqSeq.current) return;
      setRows(list || []);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load users.");
    } finally {
      if (seq === reqSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;

    return rows.filter((r) => {
      return (
        (r.email || "").toLowerCase().includes(s) ||
        String(r.display_name || "").toLowerCase().includes(s) ||
        String(r.user_id || "").includes(s) ||
        String(r.uid || "").toLowerCase().includes(s) ||
        String(r.status || "").toLowerCase().includes(s)
      );
    });
  }, [rows, q]);

  const doToggleStatus = (row: UserView) => {
    const isActive = (row.status || "active").toLowerCase() === "active";
    const next: UserStatus = isActive ? "inactive" : "active";

    showConfirmToast({
      title: isActive ? "Deactivate user?" : "Activate user?",
      message: `${isActive ? "Deactivate" : "Activate"} ${row.email}?`,
      yesLabel: isActive ? "Deactivate" : "Activate",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        label: "Reason",
        placeholder: "Enter reason...",
        required: true,
        minLength: 3,
        maxLength: 300,
        rows: 3,
      },
      onYes: async (remarksText) => {
        try {
          setLoading(true);
          await changeStatus(row.uid, next, String(remarksText || "").trim());
          toast.success(`User ${next}.`);
          load();
        } catch (e: any) {
          toast.error(e?.message || "Status change failed.");
          setLoading(false);
        }
      },
    });
  };

  const doDelete = (row: UserView) => {
    showConfirmToast({
      title: "Delete user?",
      message: `Delete ${row.email}?`,
      yesLabel: "Delete",
      noLabel: "Cancel",
      remarks: {
        enabled: true,
        label: "Reason",
        placeholder: "Enter reason for delete...",
        required: true,
        minLength: 3,
        maxLength: 300,
        rows: 3,
      },
      onYes: async (remarksText) => {
        try {
          setLoading(true);
          await deleteUser(row.uid, String(remarksText || "").trim());
          toast.success("User deleted.");
          load();
        } catch (e: any) {
          toast.error(e?.message || "Delete failed.");
          setLoading(false);
        }
      },
    });
  };

  const doResend = async (row: UserView) => {
    try {
      setLoading(true);
      await resendJoinEmail(row.uid);
      toast.success("Joining email resent.");
    } catch (e: any) {
      toast.error(e?.message || "Resend failed.");
    } finally {
      setLoading(false);
    }
  };

  const columns: RdtColumn<UserView>[] = [
    {
      key: "user",
      header: "User",
      label: "User",
      kind: "twoLine",
      primary: (r) => r.email,
      secondary: [
        (r) => (r.display_name ? `Name: ${r.display_name}` : ""),
        (r) => (r.user_id ? `ID: ${r.user_id}` : ""),
      ],
    },
    {
      key: "verified",
      header: "Verified",
      label: "Verified",
      kind: "custom",
      thClassName: "w-[120px]",
      render: (r) => (
        <span className="border px-2 py-[2px] rounded-none text-[11px]">
          {yesNo(!!r.email_verified)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      label: "Status",
      kind: "statusPill",
      value: (r) => r.status,
      tone: toneStatus,
      thClassName: "w-[140px]",
    },
    {
      key: "updated",
      header: "Updated",
      label: "Updated",
      kind: "twoLine",
      primary: (r) => (r.updated_at ? new Date(r.updated_at).toLocaleString() : "—"),
      secondary: [(r) => (r.created_at ? `Created: ${new Date(r.created_at).toLocaleString()}` : "")],
      thClassName: "w-[260px]",
    },
    {
      key: "actions",
      header: "Actions",
      label: "Actions",
      kind: "actions",
      thClassName: "w-[260px]",
    },
  ];

  const actions: RdtAction<UserView>[] = [
    {
      key: "edit",
      label: "Edit",
      icon: Pencil,
      onClick: (r) => onRowAction("edit", r),
    },
    {
      key: "details", // ✅ NEW
      label: "User Details",
      icon: IdCard,
      onClick: (r) => onRowAction("details", r),
    },
    {
      key: "toggle",
      label: "Activate/Deactivate",
      type: "icon",
      icon: (r: UserView) =>
        (r.status || "").toLowerCase() === "active" ? (
          <UserX className="h-4 w-4" />
        ) : (
          <UserCheck className="h-4 w-4" />
        ),
      onClick: (r: UserView) => doToggleStatus(r),
    } as any,
    {
      key: "resend",
      label: "Resend Joining Email",
      icon: MailPlus,
      onClick: (r) => doResend(r),
    },
    {
      key: "logs",
      label: "Activity Logs",
      icon: Activity,
      onClick: (r) => onOpenLogs?.(r.uid),
    },
    {
      key: "delete",
      label: "Delete",
      icon: Trash2,
      onClick: (r) => doDelete(r),
    },
  ];

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b px-3 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div className="text-[11px] text-muted-foreground">
          {loading ? (
            <span className="font-medium">Loading…</span>
          ) : (
            <>
              Showing <span className="font-medium">{filtered.length}</span> users
            </>
          )}
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <div className="w-full md:w-[360px]">
            <SearchInput value={q} onChange={setQ} placeholder="Search email / name / id / status..." />
          </div>

          <button
            type="button"
            className="btn-pressable border px-3 h-[34px] text-[12px] whitespace-nowrap"
            onClick={() => onAddUser?.()}
          >
            Add User
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        <ResponsiveDataTable<UserView>
          rows={filtered}
          columns={columns}
          actions={actions}
          rowKey={(r) => r.uid}
          onRowClick={(r) => onRowAction("edit", r)}
          rowClassName={(r) => (selectedRow?.uid === r.uid ? "bg-[hsl(var(--accent))]/15" : "")}
          emptyText="No users found."
        />
      </div>
    </div>
  );
}

(UsersGrid as any).formMeta = formMeta;
