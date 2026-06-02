// erp-frontend/src/router/AppRoutes.tsx

"use client";

import React, { Suspense, useEffect } from "react";
import { Routes, Route, useParams } from "react-router-dom";
import { useMenuStore } from "@/store/menu.store";
import LoaderCentered from "@/compos/other/LoaderCentered";

const viewModules = import.meta.glob("@/views/**/*.tsx");

const lazyCache: Record<string, any> = {};

function getLazy(route: string) {
  if (lazyCache[route]) return lazyCache[route];

  const clean = route.replace(/^\//, "");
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
  const { "*": rest } = useParams();
  const route = rest ? `/profile/${rest}` : "/profile";

  const LazyComponent = getLazy(route);

  return (
    <Suspense fallback={<LoaderCentered />}>
      <LazyComponent />
    </Suspense>
  );
}

const AppRoutes = React.memo(() => {
  const { menus, fetchMenus, activeModule } = useMenuStore();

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

    if (!menus.length) {
      fetchMenus();
    }
  }, [activeModule, fetchMenus, menus.length]);

  return (
    <Suspense fallback={<LoaderCentered />}>
      <Routes>
        {menus.map((item) => {
          const LazyComponent = getLazy(item.route);
          const routerPath = item.route.replace(/^\//, "");

          return (
            <Route
              key={item.id}
              path={routerPath}
              element={<LazyComponent />}
            />
          );
        })}

        <Route path="profile/*" element={<ProfileRoute />} />

        <Route path="*" element={<div>Route not found</div>} />
      </Routes>
    </Suspense>
  );
});

export default AppRoutes;