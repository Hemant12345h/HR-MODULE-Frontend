// src\pages\AuthEntry.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FlipBookAuth from "./LoginDesktop";
import FlipBookAuthMobile from "./LoginMobile";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { bootstrapUserSession } from "@/lib/sessionBootstrap";

type EntryState = "checking" | "guest";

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
        const out = await bootstrapUserSession();
        if (!alive) return;
        navigate(out.landingPath || "/profile/myprofile", { replace: true });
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