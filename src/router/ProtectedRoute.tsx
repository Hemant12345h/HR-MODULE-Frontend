// src/routes/ProtectedRoute.tsx

"use client";

import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { bootstrapUserSession } from "@/lib/sessionBootstrap";

type AuthState = "checking" | "ok" | "no";

let bootstrapPromise: Promise<any> | null = null;

export default function ProtectedRoute() {
  const location = useLocation();
  const [state, setState] = useState<AuthState>("checking");

  useEffect(() => {
    let alive = true;

    const run = async () => {
      try {
        // ✅ prevent double bootstrap calls
        if (!bootstrapPromise) {
          bootstrapPromise = bootstrapUserSession();
        }

        await bootstrapPromise;

        if (alive) setState("ok");
      } catch {
        localStorage.removeItem("user");
        sessionStorage.clear();

        bootstrapPromise = null;

        if (alive) setState("no");
      }
    };

    run();

    return () => {
      alive = false;
    };
  }, []);

  if (state === "checking") {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <LoaderCentered />
      </div>
    );
  }

  if (state === "no") {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet />;
}