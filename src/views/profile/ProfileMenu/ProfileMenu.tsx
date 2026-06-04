// src/components/ProfileMenu.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMenuStore } from "@/store/menu.store";

// REMOVE THESE IMPORTS
// import { http, unwrap, apiErrMsg } from "@/api/http";

/* ---------------- TYPES ---------------- */

type ModuleTile = {
  key: string;
  label: string;
  desc: string;
  details?: string;
  icon: string;
  route: string;
};

/* ---------------- REMOVE THESE TYPES ---------------- */

// type UserView = { ... }
// type UserDetailsView = { ... }
// type GetProfileResp = { ... }

/* ---------------- REMOVE THIS FUNCTION ---------------- */

// async function getProfile(): Promise<GetProfileResp> {
//   ...
// }

/* ---------------- INSIDE COMPONENT ---------------- */

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);

  // Default empty modules (loaded from menu store if needed)
  const [modules, setModules] = useState<ModuleTile[]>([]);

  const [modLoading, setModLoading] = useState(false);
  const [modError, setModError] = useState<string | null>(null);

  

  // Static user data (no backend call)
  const [user] = useState({
    name: "User",
    email: "",
    avatar: "/assets/icons/profile.png",
  });

  const navigate = useNavigate();
  const { setActiveModule, authorizedModules } = useMenuStore();

  useEffect(() => {
    setModLoading(true);

    try {
      const mods: ModuleTile[] = (authorizedModules || []).map((m: any) => ({
        key: m.key,
        label: m.label,
        desc: m.desc || "",
        details: (m.details || "").trim(),
        icon: m.icon || "/assets/icons/default.png",
        route: m.route || "",
      }));

      setModules(mods);
      setModError(null);
    } catch (err) {
      console.error("Module load error:", err);
      setModError("Failed to load modules");
    } finally {
      setModLoading(false);
    }
  }, [authorizedModules]);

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

  // KEEP THE REST OF THE COMPONENT EXACTLY THE SAME
}