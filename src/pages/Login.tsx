// src/pages/Login.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FlipBookAuth from "./LoginDesktop";
import FlipBookAuthMobile from "./LoginMobile";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { http, unwrap } from "@/api/http";

type EntryState = "checking" | "guest";

function safeLandingRoute(route: any) {
  const s = String(route || "").trim();
  if (!s) return "/profile/myprofile";
  if (!s.startsWith("/") || s.startsWith("//") || s.includes("://")) {
    return "/profile/myprofile";
  }
  return s;
}

export default function AuthEntry() {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [entryState, setEntryState] = useState<EntryState>("checking");

  useEffect(() => {
    let alive = true;

    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);

    (async () => {
      try {
        const out = unwrap(await http.get("/auth/session"));
        if (!alive) return;

        const landingRoute = safeLandingRoute((out as any)?.landingRoute);
        navigate(landingRoute, { replace: true });
      } catch {
        if (!alive) return;
        setEntryState("guest");
      }
    })();

    return () => {
      alive = false;
      window.removeEventListener("resize", check);
    };
  }, [navigate]);

  if (entryState === "checking" || isMobile === null) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <LoaderCentered />
      </div>
    );
  }

  return isMobile ? <FlipBookAuthMobile /> : <FlipBookAuth />;
}