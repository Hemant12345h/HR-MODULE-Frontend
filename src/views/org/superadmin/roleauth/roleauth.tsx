// src/views/org/superadmin/roleauth/RoleAuthPage.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

import { useAppTheme } from "@/hooks/useAppTheme";
import SearchInput from "@/compos/other/SearchInput";

import TenantsGrid from "./TenantsGrid";
import SuperAdminAuthorise from "./SuperAdminAuthorise";
import { apiErrMsg } from "@/api/http";
import { listTenants, type TenantRow } from "./roleauth.api";

type ViewKey = "list" | "auth";
type FormComp = React.FC<any> & {
  formMeta?: { title: string; subtitle?: string };
};

export default function RoleAuthPage() {
  const { theme } = useAppTheme();

  const [viewKey, setViewKey] = useState<ViewKey>("list");
  const [pageTitle, setPageTitle] = useState("SuperAdmin Role Auth");
  const [pageSubtitle, setPageSubtitle] = useState(
    "Assign SuperAdmin permissions per tenant (auto-create if missing).",
  );

  const [loading, setLoading] = useState(false);

  const [rows, setRows] = useState<TenantRow[]>([]);
  const [selected, setSelected] = useState<TenantRow | null>(null);

  // search for LIST page only
  const [q, setQ] = useState("");

  const formMap: Record<ViewKey, FormComp | null> = useMemo(
    () => ({
      list: TenantsGrid as FormComp,
      auth: SuperAdminAuthorise as FormComp,
    }),
    [],
  );

  const applyFormMeta = (key: ViewKey) => {
    const comp = formMap[key];
    const meta = comp?.formMeta;
    if (!meta) return;
    setPageTitle(meta.title || "SuperAdmin Role Auth");
    setPageSubtitle(meta.subtitle || "");
  };

  useEffect(() => {
    // only matters for list header
    if (viewKey === "list") applyFormMeta(viewKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  const fetchRows = async (qq?: string) => {
    try {
      setLoading(true);
      const data = await listTenants({
        q: (qq ?? q) || "",
        limit: 200,
        offset: 0,
      });
      setRows(Array.isArray(data?.items) ? data.items : []);
    } catch (e: any) {
      toast.error(apiErrMsg(e));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  // initial load
  useEffect(() => {
    fetchRows("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // auto fetch on search (debounced) - list only
  const tRef = useRef<any>(null);
  useEffect(() => {
    if (viewKey !== "list") return;
    if (tRef.current) clearTimeout(tRef.current);
    tRef.current = setTimeout(() => {
      fetchRows(q);
    }, 350);
    return () => {
      if (tRef.current) clearTimeout(tRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, viewKey]);

  const goList = () => {
    setViewKey("list");
    fetchRows(q);
  };

  const onAssign = (r: TenantRow) => {
    setSelected(r);
    setViewKey("auth");
  };

  return (
    <div
      className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col"
      data-theme={theme}
    >
      {/* HEADER ONLY FOR LIST */}
      {viewKey === "list" ? (
        <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:h-[40px]">
            <div className="flex flex-col gap-0.5 min-w-0">
              <h1 className="text-base md:text-sm font-semibold truncate">
                {pageTitle}
              </h1>
              {pageSubtitle ? (
                <p className="text-[11px] md:text-xs text-muted-foreground truncate">
                  {pageSubtitle}
                </p>
              ) : null}
            </div>

            <SearchInput
              value={q}
              onChange={setQ}
              placeholder="Search tenant / user / org…"
            />
          </div>
        </div>
      ) : null}

      {/* BODY */}
      <div className="flex-1 min-h-0 overflow-auto">
        {viewKey === "list" ? (
          <TenantsGrid
            rows={rows}
            loading={loading}
            selectedTenantID={selected?.tenant_id}
            onPick={(r) => setSelected(r)}
            onAssign={onAssign}
          />
        ) : (
          <SuperAdminAuthorise row={selected} onBack={goList} />
        )}
      </div>
    </div>
  );
}
