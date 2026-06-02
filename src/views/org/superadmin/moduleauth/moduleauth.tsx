"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, LayoutGrid, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";

import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import { Button } from "@/components/ui/button";

import { apiErrMsg } from "@/api/http";

import { fetchApprovedAdmins, fetchPendingRequests } from "./moduleauth.api";
import type { ApprovedAdminRow, PendingRequestRow } from "./moduleauth.types";

import ModuleRequestsGrid from "./ModuleRequestsGrid";
import ApprovedAdminsGrid from "./ApprovedAdminsGrid";
import UserModulesDrawer from "./UserModulesDrawer";

type ViewKey = "requests" | "approved";
type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

export default function ModuleAuthPage() {
  const { theme } = useAppTheme();

  const [viewKey, setViewKey] = useState<ViewKey>("requests");
  const [pageTitle, setPageTitle] = useState("Module Authorisation");
  const [pageSubtitle, setPageSubtitle] = useState("Approve module requests and manage active modules for tenants.");

  const [loading, setLoading] = useState(false);

  const [pending, setPending] = useState<PendingRequestRow[]>([]);
  const [approved, setApproved] = useState<ApprovedAdminRow[]>([]);

  const [selectedReq, setSelectedReq] = useState<PendingRequestRow | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerUid, setDrawerUid] = useState<string | null>(null);

  const formMap: Record<ViewKey, FormComp> = useMemo(
    () => ({
      requests: ModuleRequestsGrid as FormComp,
      approved: ApprovedAdminsGrid as FormComp,
    }),
    []
  );

  const applyFormMeta = (key: ViewKey) => {
    const meta = formMap[key]?.formMeta;
    if (!meta) return;
    setPageTitle(meta.title || "Module Authorisation");
    setPageSubtitle(meta.subtitle || "");
  };

  useEffect(() => {
    applyFormMeta(viewKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [p, a] = await Promise.all([fetchPendingRequests(), fetchApprovedAdmins()]);
      setPending(Array.isArray(p) ? p : []);
      setApproved(Array.isArray(a) ? a : []);
    } catch (e: any) {
      toast.error(e?.message || apiErrMsg(e) || "Failed to load module auth data.");
      setPending([]);
      setApproved([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openUser = (uid: string) => {
    setDrawerUid(uid);
    setDrawerOpen(true);
  };

  const onSaved = () => {
    // refresh both grids after save
    loadAll();
  };

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col" data-theme={theme}>
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-2", "md:flex-row md:items-center md:justify-between md:h-[40px]")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-[11px] md:text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={viewKey === "requests" ? "default" : "outline"}
              className="rounded-none h-8"
              onClick={() => setViewKey("requests")}
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Requests
            </Button>

            <Button
              variant={viewKey === "approved" ? "default" : "outline"}
              className="rounded-none h-8"
              onClick={() => setViewKey("approved")}
            >
              <LayoutGrid className="h-4 w-4 mr-2" />
              Approved
            </Button>

            <Button variant="outline" className="rounded-none h-8" onClick={loadAll} disabled={loading}>
              <ArrowLeft className="h-4 w-4 mr-2 rotate-180" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {viewKey === "requests" ? (
          <ModuleRequestsGrid
            rows={pending}
            loading={loading}
            selectedUid={selectedReq?.user?.uid}
            onPick={setSelectedReq}
            onApprove={(uid) => openUser(uid)}
            onReload={loadAll}
          />
        ) : (
          <ApprovedAdminsGrid rows={approved} loading={loading} onManage={(adminUid) => openUser(adminUid)} onReload={loadAll} />
        )}
      </div>

      <UserModulesDrawer open={drawerOpen} onOpenChange={setDrawerOpen} uid={drawerUid} onSaved={onSaved} />
    </div>
  );
}