// erp-frontend/src/router/AppRoutes.tsx

"use client";

import React, { Suspense, useEffect, useMemo } from "react";
import { Routes, Route } from "react-router-dom";
import { useMenuStore } from "@/store/menu.store";
import LoaderCentered from "@/compos/other/LoaderCentered";
import { hrMenu } from "@/store/hrmenu";

const viewModules = import.meta.glob("@/views/**/*.tsx");
const lazyCache: Record<string, any> = {};

function normalizeRoute(route: string) {
  return route.replace(/^\/+/, "");
}

function getLazy(route: string) {
  if (lazyCache[route]) return lazyCache[route];

  const clean = normalizeRoute(route);
  const parts = clean.split("/");
  const fileName = parts[parts.length - 1];

  const expectedPath = `/src/views/${clean}/${fileName}.tsx`;

  const match = Object.keys(viewModules).find((p) => p.endsWith(expectedPath));

  lazyCache[route] = match
    ? React.lazy(viewModules[match] as any)
    : React.lazy(() => import("@/pages/NotFound"));

  return lazyCache[route];
}

function ProfileRoute() {
  const LazyComponent = getLazy("peoplehr/profile");
  return (
    <Suspense fallback={<LoaderCentered />}>
      <LazyComponent />
    </Suspense>
  );
}

const AppRoutes = React.memo(() => {
  const { activeModule, fetchMenus } = useMenuStore();

  useEffect(() => {
    const storedModule = String(localStorage.getItem("activeModule") || "")
      .toLowerCase()
      .trim();

    if (storedModule && storedModule !== activeModule) {
      useMenuStore.setState({
        activeModule: storedModule,
        menus: [],
        lastFetchedModule: null,
      });
      return;
    }

    fetchMenus();
  }, [activeModule, fetchMenus]);

  // ✅ derive routes from SAME menu source
  const routes = useMemo(() => {
    return hrMenu.map((item) => ({
      id: item.id,
      path: normalizeRoute(item.route),
      route: item.route,
    }));
  }, []);

  return (
    <Suspense fallback={<LoaderCentered />}>
      <Routes>
        {routes.map((r) => {
          const LazyComponent = getLazy(r.route);

          return (
            <Route key={r.id} path={r.path} element={<LazyComponent />} />
          );
        })}

        <Route path="profile/*" element={<ProfileRoute />} />

        <Route path="*" element={<div>Route not found</div>} />
      </Routes>
    </Suspense>
  );
});

export default AppRoutes;