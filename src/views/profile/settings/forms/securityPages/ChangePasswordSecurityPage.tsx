"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, History, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { showConfirmToast } from "@/compos/other/ConfirmToast";
import { http, unwrap, apiErrMsg } from "@/api/http";

type ApiPasswordChange = {
  id: string;
  changed_at: string;
};

type PasswordChange = {
  id: string;
  changedAt: string;
};

function mapHistory(items: any): PasswordChange[] {
  const arr: ApiPasswordChange[] = Array.isArray(items) ? items : [];
  return arr
    .filter((x) => x && typeof x.changed_at === "string")
    .map((x) => ({
      id: String(x.id ?? x.changed_at),
      changedAt: x.changed_at,
    }));
}

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;

  const date = d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const time = d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return `${date} ${time}`;
}

function PasswordField(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  visible: boolean;
  onToggle: () => void;
  autoComplete?: string;
  disabled?: boolean;
}) {
  const { value, onChange, placeholder, visible, onToggle, autoComplete, disabled } =
    props;

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="pr-10 h-9 text-xs"
        disabled={disabled}
      />
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function ChangePasswordSecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [history, setHistory] = useState<PasswordChange[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  async function loadHistory() {
    try {
      setHistoryLoading(true);
      const res = await http.get("/profile/password-history");
      const env = unwrap<any>(res as any);
      const list = env?.data?.history;
      setHistory(mapHistory(list));
    } catch (e) {
      toast.error(apiErrMsg(e));
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const passwordChecks = useMemo(() => {
    return {
      minLen: newPassword.length >= 8,
      notSame:
        !!newPassword &&
        !!currentPassword &&
        newPassword !== currentPassword,
      matches:
        !!confirmPassword && !!newPassword && newPassword === confirmPassword,
    };
  }, [currentPassword, newPassword, confirmPassword]);

  function validateForm() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return "All fields are required.";
    }
    if (newPassword.length < 8) {
      return "New password must be at least 8 characters.";
    }
    if (newPassword !== confirmPassword) {
      return "New password and confirmation do not match.";
    }
    if (newPassword === currentPassword) {
      return "New password must be different from the current password.";
    }
    return null;
  }

  async function doChangePassword() {
    setLoading(true);
    try {
      await http.post("/profile/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFormError(null);

      toast.success("Password changed successfully.");
      await loadHistory();
    } catch (e) {
      toast.error(apiErrMsg(e));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }

    setFormError(null);

    showConfirmToast({
      title: "Change password?",
      message: "Are you sure you want to update your password?",
      yesLabel: "Yes, update",
      noLabel: "Cancel",
      onYes: doChangePassword,
    });
  }

  return (
    <div className="w-full h-full min-h-0 overflow-auto">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_380px] gap-3 min-h-full">
        <div className="border bg-[hsl(var(--card))] flex flex-col">
          <div className="border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md border flex items-center justify-center bg-[hsl(var(--background))]">
                <KeyRound className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Change Password</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Update your account password securely.
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0 p-4">
            <form
              onSubmit={handleSubmit}
              className="h-full"
            >
              <div className="space-y-4 mb-4">
                {formError ? (
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                    {formError}
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Current Password</label>
                  <PasswordField
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    placeholder="Enter current password"
                    visible={showCurrent}
                    onToggle={() => setShowCurrent((v) => !v)}
                    autoComplete="current-password"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">New Password</label>
                  <PasswordField
                    value={newPassword}
                    onChange={setNewPassword}
                    placeholder="Enter new password"
                    visible={showNew}
                    onToggle={() => setShowNew((v) => !v)}
                    autoComplete="new-password"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Confirm New Password</label>
                  <PasswordField
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    placeholder="Re-enter new password"
                    visible={showConfirm}
                    onToggle={() => setShowConfirm((v) => !v)}
                    autoComplete="new-password"
                    disabled={loading}
                  />
                </div>

                <div className="rounded-md border bg-[hsl(var(--background))] p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <div className="text-xs font-medium">Password checks</div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className={passwordChecks.minLen ? "text-primary" : "text-muted-foreground"}>
                      • Minimum 8 characters (Use letters, numbers & symbols.)
                    </div>
                    <div className={passwordChecks.notSame ? "text-primary" : "text-muted-foreground"}>
                      • Must be different from current password
                    </div>
                    <div className={passwordChecks.matches ? "text-primary" : "text-muted-foreground"}>
                      • Confirmation must match new password
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    size="sm"
                    className="rounded-none"
                    disabled={loading}
                  >
                    {loading ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              </div>

              <div className="min-h-0">
                <div className="h-full border rounded-md bg-[hsl(var(--background))]">
                  <div className="border-b px-3 py-3">
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-primary" />
                      <div>
                        <div className="text-sm font-semibold">
                          Recent Password Changes
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Last 5 password update records.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 h-[320px] overflow-auto">
                    {historyLoading ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <LoaderCentered />
                      </div>
                    ) : history.length === 0 ? (
                      <div className="text-xs text-muted-foreground">
                        No password change history found.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {history.slice(0, 5).map((item, idx) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 border rounded-md px-3 py-2 bg-[hsl(var(--card))]"
                          >
                            <div className="h-7 w-7 shrink-0 rounded-full border flex items-center justify-center text-[11px] font-semibold text-muted-foreground">
                              {idx + 1}
                            </div>

                            <div className="min-w-0">
                              <div className="text-xs font-medium">
                                {formatDate(item.changedAt)}
                              </div>
                              <div className="text-[11px] text-muted-foreground mt-0.5">
                                Password updated successfully
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}