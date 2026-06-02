"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronDown,
  ChevronUp,
  Search,
  X,
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { useAppTheme } from "@/hooks/useAppTheme";

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import { useNotifStore } from "@/store/notifications.store";

import SmartDatePicker from "@/compos/other/SmartDatePicker";

interface NotificationSidebarProps {
  onClose: () => void;
}

type NotificationType = "success" | "info" | "warning" | "danger";

interface NotificationItem {
  id: number | string;
  type: NotificationType;
  title: string;
  message: string;
  username?: string;
  dt?: string; // "dd mmm yyyy hh:ii"
  isHeader?: boolean;
}

/* ===== API types ===== */
type NotifDTO = {
  id: number;
  modulename: string;
  username: string;
  title: string;
  message: string;
  color: string;
  created_at: string;
};

type NotifGroupDTO = { module: string; items: NotifDTO[] };

type NotifDayResp = {
  date: string;
  lastReadId: number;
  latestId: number;
  unreadCount: number;
  groups: NotifGroupDTO[];
};

export default function NotificationSidebar({
  onClose,
}: NotificationSidebarProps) {
  const { theme } = useAppTheme();

  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ store date as YYYY-MM-DD for SmartDatePicker
  const toYmd = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${da}`;
  };
  const todayYmd = () => toYmd(new Date());

  const [ymd, setYmd] = useState<string>(() => toYmd(new Date()));

  const [notifications, setNotifications] = useState<
    Record<string, NotificationItem[]>
  >({});
  const [loading, setLoading] = useState(false);

  const markRead = useNotifStore((s) => s.markRead);
  const refreshUnread = useNotifStore((s) => s.refreshUnread);

  const fmtDt = (iso: string) => {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    const s = dt.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    return s.replace(",", "");
  };

  const mapType = (color: string): NotificationType => {
    const c = String(color || "").toLowerCase();
    if (c.includes("success") || c.includes("green")) return "success";
    if (
      c.includes("warning") ||
      c.includes("warn") ||
      c.includes("yellow") ||
      c.includes("orange")
    )
      return "warning";
    if (c.includes("danger") || c.includes("error") || c.includes("red"))
      return "danger";
    return "info";
  };

  const typeStyles: Record<
    NotificationType,
    { color: string; icon: React.ReactNode; badgeColor: string }
  > = {
    success: {
      color: "border-l-green-500",
      icon: <CheckCircle2 className="text-green-500" size={18} />,
      badgeColor: "bg-green-500",
    },
    info: {
      color: "border-l-blue-500",
      icon: <Info className="text-blue-500" size={18} />,
      badgeColor: "bg-blue-500",
    },
    warning: {
      color: "border-l-yellow-500",
      icon: <AlertTriangle className="text-yellow-500" size={18} />,
      badgeColor: "bg-yellow-500",
    },
    danger: {
      color: "border-l-red-500",
      icon: <AlertOctagon className="text-red-500" size={18} />,
      badgeColor: "bg-red-500",
    },
  };

  const toggleGroup = (group: string) =>
    setExpandedGroup((prev) => (prev === group ? null : group));

  const fetchByYmd = async (dateYmd: string) => {
    setLoading(true);
    try {
      const data = unwrapNode<NotifDayResp>(
        await reactHttp.get("/notifications", {
          params: { date: dateYmd, limit: 200 },
        }),
      );

      const next: Record<string, NotificationItem[]> = {};
      for (const g of data.groups || []) {
        next[g.module] = (g.items || []).map((x) => ({
          id: x.id,
          type: mapType(x.color),
          title: x.title,
          message: x.message,
          username: x.username || "",
          dt: fmtDt(x.created_at),
        }));
      }
      setNotifications(next);

      if (dateYmd === todayYmd() && data.latestId > 0)
        await markRead(data.latestId);
      else await refreshUnread();
    } catch (e) {
      console.error(nodeApiErrMsg(e));
    } finally {
      setLoading(false);
    }
  };

  // ✅ fetch when ymd changes (picker or arrows)
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      fetchByYmd(ymd);
      return;
    }
    fetchByYmd(ymd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ymd]);

  const changeDate = (direction: number) => {
    const d = new Date(ymd);
    if (Number.isNaN(d.getTime())) return;
    d.setDate(d.getDate() + direction);
    setYmd(toYmd(d));
  };

  const filteredNotifications: Record<string, NotificationItem[]> =
    useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      const entries = Object.entries(notifications).map(([group, items]) => {
        const filtered = !q
          ? items
          : items.filter(
              (n) =>
                n.title.toLowerCase().includes(q) ||
                n.message.toLowerCase().includes(q),
            );
        return [group, filtered] as const;
      });
      return Object.fromEntries(
        entries.filter(([, items]) => items.length > 0),
      );
    }, [notifications, searchQuery]);

  return (
    <div
      data-theme={theme}
      className="
        fixed right-0 top-0 h-screen w-full sm:w-[420px] flex flex-col shadow-2xl z-50
        bg-[hsl(var(--background))] text-[hsl(var(--foreground))]
        border-l border-[hsl(var(--border))] transition-colors duration-300
      "
    >
      {/* Header */}
      <div
        className="
          h-[60px] flex items-center justify-between px-4 shadow-md
          bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]
          border-b border-[hsl(var(--border))]
        "
      >
        <h2 className="font-semibold text-lg">Notifications</h2>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--muted))]/30"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search size={18} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--muted))]/30"
            onClick={onClose}
          >
            <X size={20} />
          </Button>
        </div>
      </div>

      {/* Search */}
      {showSearch && (
        <div className="p-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
          <Input
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[hsl(var(--card))] text-[hsl(var(--foreground))] border-[hsl(var(--input))]"
          />
        </div>
      )}

      {/* Groups */}
      <div className="flex-1 overflow-y-auto p-4 space-y-10 bg-[hsl(var(--muted))]">
        {loading && (
          <div className="text-xs text-[hsl(var(--muted-foreground))] px-1">
            Loading...
          </div>
        )}

        {!loading && Object.keys(filteredNotifications).length === 0 && (
          <div className="text-sm text-[hsl(var(--muted-foreground))] px-1">
            No notifications
          </div>
        )}

        {Object.entries(filteredNotifications).map(([group, items]) => {
          const isExpanded = expandedGroup === group;

          const combinedStack: NotificationItem[] = [
            {
              id: `${group}-header`,
              type: "info",
              title: group,
              message: `${items.length} Notifications`,
              isHeader: true,
            },
            ...items,
          ];

          const visibleStack = !isExpanded
            ? combinedStack.slice(0, 3)
            : combinedStack;

          const counts = items.reduce<Record<NotificationType, number>>(
            (acc, n) => {
              acc[n.type] = (acc[n.type] || 0) + 1;
              return acc;
            },
            { success: 0, info: 0, warning: 0, danger: 0 },
          );

          return (
            <div
              key={group}
              className="relative transition-all duration-300 pb-10 border-b border-[hsl(var(--border))]"
            >
              <div
                className={`transition-all duration-500 relative ${isExpanded ? "space-y-3 mt-2" : "h-[120px]"}`}
              >
                {visibleStack.map((n, index) => {
                  const style = typeStyles[n.type];

                  return (
                    <div
                      key={n.id}
                      onClick={() => toggleGroup(group)}
                      className={`${n.isHeader ? "min-h-[125px]" : ""} flex items-start gap-3 p-4 border-l-4 shadow-md hover:shadow-lg transition-all cursor-pointer
                          ${n.isHeader ? "border-l-[hsl(var(--border))]" : style.color}
                          bg-[hsl(var(--card))] text-[hsl(var(--foreground))]
                          ${
                            isExpanded
                              ? "relative"
                              : `absolute left-0 right-0 bottom-0 translate-y-[${index * 8}px] scale-[${
                                  1 - index * 0.04
                                }] opacity-95`
                          }`}
                      style={
                        !isExpanded
                          ? { zIndex: 20 - index, bottom: index * -8 }
                          : {}
                      }
                    >
                      <div className="mt-1">{!n.isHeader && style.icon}</div>

                      <div className="flex-1">
                        <h4
                          className={`font-medium text-sm ${
                            n.isHeader
                              ? "font-semibold text-base flex justify-between items-center"
                              : ""
                          }`}
                        >
                          {n.title}
                          {n.isHeader && (
                            <span className="flex gap-2">
                              {Object.entries(counts).map(([key, val]) => (
                                <span
                                  key={key}
                                  className={`text-[10px] text-white px-2 py-[2px] ${
                                    typeStyles[key as NotificationType]
                                      .badgeColor
                                  }`}
                                >
                                  {val}
                                </span>
                              ))}
                            </span>
                          )}
                        </h4>

                        <p className="text-xs text-[hsl(var(--muted-foreground))] leading-tight whitespace-pre-line">
                          {n.message}
                        </p>

                        {n.isHeader && !isExpanded && (
                          <div className="mt-3">
                            <SailingVessel />
                          </div>
                        )}

                        {!n.isHeader && (
                          <div className="mt-2 flex items-center justify-between text-[10px] text-[hsl(var(--muted-foreground))]/70">
                            <span className="truncate max-w-[55%]">
                              {n.username || ""}
                            </span>
                            <span className="whitespace-nowrap">
                              {n.dt || ""}
                            </span>
                          </div>
                        )}
                      </div>

                      {n.isHeader && (
                        <div className="ml-2 flex items-center">
                          {isExpanded ? (
                            <ChevronUp size={18} />
                          ) : (
                            <ChevronDown size={18} />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Date Bar (SmartDatePicker, auto fetch on change) */}
      <div
        className="
          h-[40px] flex items-center justify-between px-3 gap-2
          bg-[hsl(var(--muted))] border-t border-[hsl(var(--border))]
          transition-colors duration-300
        "
      >
        <Button variant="ghost" size="icon" onClick={() => changeDate(-1)}>
          <ArrowLeft size={18} />
        </Button>

        <div className="border rounded">
          <SmartDatePicker
            mode="single"
            value={ymd}
            placeholder="Select date"
            onChange={(v) => {
              const s = typeof v === "string" ? v : "";
              if (!s) return;
              setYmd(s); // ✅ triggers fetch automatically
            }}
            closeOnSelect
          />
        </div>

        <Button variant="ghost" size="icon" onClick={() => changeDate(1)}>
          <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  );
}

function SailingVessel() {
  return (
    <div className="sailWrap relative h-[58px] w-full overflow-hidden rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40">
      <div className="waves absolute left-0 right-0 bottom-0 h-[26px]" />

      <div className="boatSail boat1 absolute bottom-[14px] left-[-80px]">
        <div className="boatBob">
          <svg width="72" height="40" viewBox="0 0 72 40" fill="none">
            <path
              d="M30 6 L30 28"
              stroke="hsl(var(--foreground))"
              strokeWidth="2"
            />
            <path
              d="M30 7 L52 20 L30 20 Z"
              fill="hsl(var(--primary))"
              opacity="0.9"
            />
            <path
              d="M28 10 L12 20 L28 20 Z"
              fill="hsl(var(--primary))"
              opacity="0.6"
            />
            <path
              d="M12 28 H58 L50 36 H20 Z"
              fill="hsl(var(--foreground))"
              opacity="0.9"
            />
          </svg>
        </div>
      </div>

      <div className="boatSail boat2 absolute bottom-[14px] left-[-80px]">
        <div className="boatBob">
          <svg width="72" height="40" viewBox="0 0 72 40" fill="none">
            <path
              d="M30 6 L30 28"
              stroke="hsl(var(--foreground))"
              strokeWidth="2"
            />
            <path
              d="M30 7 L52 20 L30 20 Z"
              fill="hsl(var(--primary))"
              opacity="0.8"
            />
            <path
              d="M28 10 L12 20 L28 20 Z"
              fill="hsl(var(--primary))"
              opacity="0.5"
            />
            <path
              d="M12 28 H58 L50 36 H20 Z"
              fill="hsl(var(--foreground))"
              opacity="0.85"
            />
          </svg>
        </div>
      </div>

      <style>{`
        .waves {
          background:
            radial-gradient(circle at 10px 10px, hsl(var(--primary)) 0 6px, transparent 7px) 0 0 / 24px 24px,
            radial-gradient(circle at 22px 18px, hsl(var(--primary)) 0 5px, transparent 6px) 0 0 / 28px 28px;
          opacity: 0.35;
          animation: waveMove 3.2s linear infinite;
        }
        .boatSail { filter: drop-shadow(0 4px 6px rgba(0,0,0,0.18)); will-change: transform; }
        .boatBob { animation: bob 1.6s ease-in-out infinite; will-change: transform; }
        .boat1 { animation: sail 11s linear infinite; }
        .boat2 { animation: sail 11s linear infinite; animation-delay: -5.5s; opacity: 0.95; }
        @keyframes sail { 0% { transform: translateX(0); } 100% { transform: translateX(520px); } }
        @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
        @keyframes waveMove { 0% { background-position: 0 0, 0 0; } 100% { background-position: 140px 0, 180px 0; } }
      `}</style>
    </div>
  );
}
