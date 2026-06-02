"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Eye, EyeOff, Lock, History } from "lucide-react";
import { toast } from "react-toastify";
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

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [historyLoading, setHistoryLoading] = useState(false);
  const [history, setHistory] = useState<PasswordChange[]>([]);

  function mapHistory(items: any): PasswordChange[] {
    const arr: ApiPasswordChange[] = Array.isArray(items) ? items : [];
    return arr
      .filter((x) => x && typeof x.changed_at === "string")
      .map((x) => ({
        id: String(x.id ?? x.changed_at),
        changedAt: x.changed_at,
      }));
  }

  async function loadHistory() {
    try {
      setHistoryLoading(true);
      const res = await http.get("/profile/password-history");

      // Your API returns: { data: { data: { history: [...] } } }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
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

  return (
    <div className="w-full h-full px-4 py-8 flex items-center justify-center overflow-hidden">
      <div className="w-full grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)] items-center">
        {/* ===== LEFT: CHANGE PASSWORD ===== */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-[380px] h-[380px] sm:w-[420px] sm:h-[420px] md:w-[460px] md:h-[460px] rotate-12 bg-[hsl(var(--background))] p-2" />

            <div className="absolute w-full h-full inset-0 flex items-center justify-center">
              <div
                className="w-[360px] h-[360px] rounded-2xl sm:w-[400px] sm:h-[400px] md:w-[440px] md:h-[440px]
                rotate-12 bg-[hsl(var(--card))] border border-primary/40"
              >
                <div className="-rotate-12 w-full h-full overflow-hidden shadow-4xl p-8 flex flex-col gap-5">
                  <div className="flex items-center pl-12 gap-2 text-primary">
                    <Lock className="w-5 h-5" />
                    <div>
                      <div className="text-base sm:text-lg font-semibold">
                        Change Password
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Keep your ERP account secure.
                      </div>
                    </div>
                  </div>

                  <form
                    className="space-y-3 w-80 h-full pl-12 overflow-hidden pr-1"
                    onSubmit={handleSubmit}
                  >
                    {formError && (
                      <p className="text-xs sm:text-sm text-destructive mb-1">
                        {formError}
                      </p>
                    )}

                    {/* Current */}
                    <div className="space-y-1">
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showCurrent ? "text" : "password"}
                          autoComplete="current-password"
                          value={currentPassword}
                          placeholder="Current Password.."
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="pr-9 h-9 text-xs sm:text-sm"
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-2 flex items-center text-muted-foreground hover:text-foreground"
                          onClick={() => setShowCurrent((v) => !v)}
                          disabled={loading}
                        >
                          {showCurrent ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* New */}
                    <div className="space-y-1">
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNew ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="New Password.."
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="pr-9 h-9 text-xs sm:text-sm"
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-2 flex items-center text-muted-foreground hover:text-foreground"
                          onClick={() => setShowNew((v) => !v)}
                          disabled={loading}
                        >
                          {showNew ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs pt-1 pl-2 text-muted-foreground">
                        Min 8 chars. Use letters, numbers & symbols.
                      </p>
                    </div>

                    {/* Confirm */}
                    <div className="space-y-1">
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirm ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Confirm New Password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pr-9 h-9 text-xs sm:text-sm"
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-2 flex items-center text-muted-foreground hover:text-foreground"
                          onClick={() => setShowConfirm((v) => !v)}
                          disabled={loading}
                        >
                          {showConfirm ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="pt-1 flex justify-end">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={loading}
                        className="text-xs sm:text-sm"
                      >
                        {loading ? "Updating..." : "Update Password"}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== RIGHT: PASSWORD HISTORY ===== */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-[380px] h-[380px] sm:w-[420px] sm:h-[420px] md:w-[460px] md:h-[460px] rotate-12 bg-[hsl(var(--background))] p-2" />

            <div className="absolute w-full h-full inset-0 flex items-center justify-center">
              <Card
                className="w-[360px] h-[360px] sm:w-[400px] sm:h-[400px] md:w-[440px] md:h-[440px]
                rotate-12 bg-[hsl(var(--card))] border border-primary/40 card-3d"
              >
                <div className="-rotate-12 w-full h-full p-6 flex flex-col">
                  <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2">
                      <History className="w-5 h-5 text-primary" />
                      <CardTitle className="text-base md:text-lg">
                        Last Password Changes
                      </CardTitle>
                    </div>
                    <CardDescription>
                      Shows the last 5 times your password was updated.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="border-none flex-1">
                    {historyLoading ? (
                      <p className="text-xs text-muted-foreground">
                        Loading history...
                      </p>
                    ) : history.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No password change history found.
                      </p>
                    ) : (
                      <ul className="space-y-3 text-xs md:text-sm max-h-56 overflow-y-auto pr-1">
                        {history.slice(0, 5).map((item, idx) => (
                          <li
                            key={item.id}
                            className="flex items-center gap-3 rounded-md border-none bg-card/60 px-3 py-2"
                          >
                            <span className="w-6 text-right font-semibold text-muted-foreground">
                              {idx + 1}.
                            </span>
                            <span className="font-medium">
                              {formatDate(item.changedAt)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
