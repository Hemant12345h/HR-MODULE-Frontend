// ProfileMenu.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useThemeStore } from "@/store/theme.store";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { Settings, KeyRound, LucideIcon, HelpCircle, User } from "lucide-react";

import { useMenuStore } from "@/store/menu.store";
import { http, unwrap, apiErrMsg } from "@/api/http";

/* ---------------- TYPES ---------------- */

type ModuleTile = {
  key: string;
  label: string;
  desc: string;
  details?: string;
  icon: string;
  route: string;
};

type UserView = {
  user_id: number;
  uid?: string | null;
  email?: string | null;
  display_name?: string | null;
};

type UserDetailsView = {
  photo_path?: string | null;
};

type GetProfileResp = {
  user: UserView;
  details: UserDetailsView;
};

/* ---------------- HELPERS ---------------- */

function photoValue(v: any): string {
  const s = String(v || "").trim();
  if (!s) return "/assets/icons/profile.png";
  if (/^(https?:\/\/|data:|blob:)/i.test(s)) return s;

  const base = String(import.meta.env.VITE_FILES_BASE_URL || "").replace(
    /\/+$/,
    "",
  );
  const path = s.startsWith("/") ? s : `/${s}`;
  return base ? `${base}${path}` : path;
}

async function getProfile(): Promise<GetProfileResp> {
  const res = await http.get("/profile");
  const out = unwrap<any>(res as any);
  const d = out?.data ?? out ?? {};

  return {
    user: (d.user || {}) as UserView,
    details: (d.details || {}) as UserDetailsView,
  };
}

/* ---------------- COMPONENT ---------------- */

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const [modules, setModules] = useState<ModuleTile[]>([]);
  const [modLoading, setModLoading] = useState(false);
  const [modError, setModError] = useState<string | null>(null);

  const { theme } = useThemeStore();
  const moduleTextClass = theme === "dark" ? "text-white" : "text-black";

  const [user, setUser] = useState({
    name: "",
    email: "",
    avatar: "/assets/icons/profile.png",
  });

  const navigate = useNavigate();
  const { setActiveModule } = useMenuStore();

  useEffect(() => {
    let cancelled = false;

    const loadAll = async () => {
      try {
        setModLoading(true);
        setModError(null);

        const [modsRes, profileRes] = await Promise.all([
          http
            .post("/menu/modules", {})
            .then((res) => unwrap<{ modules: ModuleTile[] }>(res)),
          getProfile(),
        ]);

        const mods: ModuleTile[] = (modsRes.modules || []).map((m: any) => ({
          key: m.key,
          label: m.label,
          desc: m.desc || "",
          details: (m.details || "").trim(),
          icon: m.icon,
          route: m.route,
        }));

        if (!cancelled) {
          setModules(mods);
          setUser({
            name: String(profileRes?.user?.display_name || "").trim(),
            email: String(profileRes?.user?.email || "").trim(),
            avatar: photoValue(profileRes?.details?.photo_path),
          });
        }
      } catch (err) {
        console.error("Profile/Menu load error:", err);
        if (!cancelled) setModError(apiErrMsg(err));
      } finally {
        if (!cancelled) setModLoading(false);
      }
    };

    loadAll();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleClick = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const handleModuleClick = (mod: ModuleTile) => {
    const moduleKey = String(mod.key || mod.label || "")
      .toLowerCase()
      .trim();

    setActiveModule(moduleKey);

    useMenuStore.setState({
      activeModule: moduleKey,
      workingModule: mod.label,
      menus: [],
      lastFetchedModule: null,
    });

    localStorage.setItem("activeModule", moduleKey);
    localStorage.setItem("workingModule", mod.label);

    if (mod.route) navigate(mod.route);
    setOpen(false);
  };

  const showDetails =
    !modLoading && !modError && modules.length > 0 && modules.length < 5;

  const hasModules = !modLoading && !modError && modules.length > 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <motion.img
          src={user.avatar || "/assets/icons/profile.png"}
          alt="Profile"
          className="
            w-10 h-10 rounded-full cursor-pointer object-cover
            border border-[hsl(var(--border))]
            shadow-md sidebar-icon-3d
            transition-all
          "
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.96 }}
        />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        className="
          w-80 min-h-[500px] rounded-2xl z-[9999]
          overflow-hidden
          sidebar-glass
          border border-[hsl(var(--border))]
          shadow-2xl backdrop-blur-xl
          animate-in fade-in-50
          p-0
        "
      >
        <div className="flex h-full min-h-[500px] flex-col">
          {/* HEADER */}
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-start gap-3">
              <div className="flex shrink-0 flex-col items-center gap-1">
                <img
                  src={user.avatar || "/assets/icons/profile.png"}
                  alt="User Avatar"
                  className="
                    w-16 h-16 rounded-full border object-cover
                    border-[hsl(var(--border))]
                    shadow-lg sidebar-icon-3d
                  "
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm leading-tight break-words">
                  {user.name || "User"}
                </p>

                <p className="text-xs text-muted-foreground break-all mt-1">
                  {user.email || "-"}
                </p>
              </div>
            </div>
          </div>

          <Separator className="opacity-40" />

          {/* MODULE GRID */}
          <div className="flex-1 min-h-0 px-4 py-3">
            <div className="grid grid-cols-4 gap-3 max-h-[55vh] overflow-y-auto pr-1">
              {modLoading && (
                <span className="text-[11px] text-muted-foreground col-span-4 text-center">
                  Loading modules…
                </span>
              )}

              {!modLoading && modError && (
                <span className="text-[11px] text-red-500 col-span-4 text-center">
                  {modError}
                </span>
              )}

              {!modLoading && !modError && modules.length === 0 && (
                <span className="text-[11px] text-muted-foreground col-span-4 text-center">
                  No modules configured
                </span>
              )}

              {!modLoading &&
                !modError &&
                modules.map((mod) => (
                  <button
                    key={mod.key}
                    onClick={() => handleModuleClick(mod)}
                    className="
                      group
                      flex flex-col items-center justify-center
                      rounded-xl p-2
                      bg-[hsl(var(--foreground))/0.02]
                      hover:bg-[hsl(var(--foreground))/0.08]
                      border border-transparent
                      hover:border-[hsl(var(--border))]
                      transition-all
                      focus:outline-none focus-visible:ring-2
                      focus-visible:ring-[hsl(var(--primary))]
                    "
                  >
                    <div className="w-9 h-9 mb-1 flex items-center justify-center">
                      <img
                        src={mod.icon}
                        alt={mod.label}
                        className="w-9 h-9 object-contain rounded-md icon-3d"
                      />
                    </div>
                    <span
                      className={`text-[9px] font-medium leading-tight truncate max-w-full ${moduleTextClass}`}
                    >
                      {mod.label}
                    </span>
                  </button>
                ))}
            </div>

            {showDetails && (
              <div className="mt-3 border border-[hsl(var(--border))] rounded-xl p-2 bg-[hsl(var(--foreground))/0.02]">
                <div className="text-[11px] font-semibold mb-2">
                  About Module&apos;s :
                </div>

                <div className="max-h-[220px] overflow-y-auto pr-1 space-y-3">
                  {modules.map((m) => (
                    <div key={`d_${m.key}`} className="text-left">
                      <div className="text-[11px] font-semibold">
                        {m.label} :
                      </div>
                      <div className="text-[11px] text-muted-foreground text-justify whitespace-pre-wrap">
                        {(m.details || "").trim() || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator className="opacity-40" />

          {/* BOTTOM ACTIONS */}
          <div className="px-3 py-2">
            <div className="flex items-center justify-around gap-1 rounded-xl bg-[hsl(var(--foreground))/0.05] p-1">
              <ActionItem
                icon={User}
                label="Profile"
                onClick={() => handleClick("/profile/myprofile")}
              />

              {hasModules && (
                <>
                  <ActionItem
                    icon={KeyRound}
                    label="Password"
                    onClick={() => handleClick("/profile/password")}
                  />

                  <ActionItem
                    icon={Settings}
                    label="Settings"
                    onClick={() => handleClick("/profile/settings")}
                  />

                  <ActionItem
                    icon={HelpCircle}
                    label="Help"
                    onClick={() => handleClick("/profile/help")}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ActionItem({
  icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="
        group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg
        px-1 py-1.5 cursor-pointer
        hover:bg-primary hover:text-white
        transition-all
      "
    >
      <IconActionButton icon={icon} label={label} />
      <span className="text-[10px] leading-none text-muted-foreground group-hover:text-white truncate">
        {label}
      </span>
    </div>
  );
}

function IconActionButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="
        h-7 w-7 rounded-full
        flex items-center justify-center
        bg-[hsl(var(--foreground))/0.03]
        hover:bg-[hsl(var(--foreground))/0.12]
        p-0 pointer-events-none
      "
      onClick={onClick}
      aria-label={label}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
}
