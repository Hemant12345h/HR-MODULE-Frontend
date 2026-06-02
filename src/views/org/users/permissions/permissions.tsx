// erp-frontend/src/views/org/users/permissions/roles/RolesPage.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SquarePlus, FileText, ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";

import { cn } from "@/lib/utils";
import { useAppTheme } from "@/hooks/useAppTheme";
import { Button } from "@/components/ui/button";

import { http, unwrap, apiErrMsg } from "@/api/http";

import RolesGrid from "./RolesGrid";
import RoleFormDrawer, { deleteRole, type RoleView } from "./RoleFormDrawer";
import RoleAuthorise from "./RoleAuthorise";
import RolePdfListDummy from "./RolePdfListDummy";
import RolePdfViewDummy from "./RolePdfViewDummy";

type ViewKey = "list" | "pdf_list" | "pdf_view" | "auth";
type FormComp = React.FC<any> & { formMeta?: { title: string; subtitle?: string } };

const API_PREFIX = "/org";

type RoleSummaryApi = {
  role_uuid: string;
  role_name: string;
  users_count: number;
  created_at?: string;
  updated_at?: string;
  created_by_name?: string;
  updated_by_name?: string;
};

function mapSummary(x: RoleSummaryApi): RoleView {
  return {
    uid: x.role_uuid,
    role_name: x.role_name,
    total_users: Number(x.users_count || 0),
    created_at: x.created_at,
    updated_at: x.updated_at,
    created_by_name: x.created_by_name,
    updated_by_name: x.updated_by_name,
    // status is not in summary response; keep undefined
  };
}

export default function RolesPage() {
  const { theme } = useAppTheme();

  const [viewKey, setViewKey] = useState<ViewKey>("list");
  const [pageTitle, setPageTitle] = useState("Roles");
  const [pageSubtitle, setPageSubtitle] = useState(
    "Create roles, manage status, view assigned users, and authorise permissions."
  );

  const [loading, setLoading] = useState(false);

  // ✅ real data
  const [rows, setRows] = useState<RoleView[]>([]);
  const [selected, setSelected] = useState<RoleView | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"new" | "edit">("new");
  const [drawerRole, setDrawerRole] = useState<RoleView | null>(null);

  const formMap: Record<ViewKey, FormComp | null> = useMemo(
    () => ({
      list: RolesGrid as FormComp,
      pdf_list: RolePdfListDummy as FormComp,
      pdf_view: RolePdfViewDummy as FormComp,
      auth: RoleAuthorise as FormComp,
    }),
    []
  );

  const applyFormMeta = (key: ViewKey) => {
    const comp = formMap[key];
    const meta = comp?.formMeta;
    if (!meta) return;
    setPageTitle(meta.title || "Roles");
    setPageSubtitle(meta.subtitle || "");
  };

  useEffect(() => {
    applyFormMeta(viewKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);

  const goList = () => setViewKey("list");

  const fetchRows = async () => {
    try {
      setLoading(true);
      const res = await http.get(`${API_PREFIX}/roles-summary`);
      const data = unwrap<RoleSummaryApi[]>(res as any);
      setRows(Array.isArray(data) ? data.map(mapSummary) : []);
    } catch (e) {
      toast.error(apiErrMsg(e));
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => {
    setDrawerMode("new");
    setDrawerRole(null);
    setDrawerOpen(true);
  };

  const openEdit = (r: RoleView) => {
    setDrawerMode("edit");
    setDrawerRole(r);
    setDrawerOpen(true);
  };

  const onSaved = (saved: RoleView) => {
    setRows((prev) => {
      const idx = prev.findIndex((x) => x.uid === saved.uid);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...prev[idx], ...saved };
        return next;
      }
      return [saved, ...prev];
    });
    setSelected(saved);
    goList();
  };

  const onDelete = async (r: RoleView, remarks: string) => {
    // remarks currently only used by frontend confirm;
    // backend DELETE /roles/{uuid} ignores body, so we just call delete.
    try {
      await deleteRole(r.uid);

      setRows((prev) => prev.filter((x) => x.uid !== r.uid));
      if (selected?.uid === r.uid) setSelected(null);

      toast.success("Role deleted.");
      goList();
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete role.");
    }
  };

  const onRowAction = (action: "pdf" | "edit" | "auth", r: RoleView) => {
    setSelected(r);

    if (action === "edit") {
      openEdit(r);
      return;
    }

    // ✅ uuid automatically available as selected.uid for both screens
    if (action === "pdf") {
      setViewKey("pdf_view");
      return;
    }

    setViewKey("auth");
  };

  const openPdfList = () => setViewKey("pdf_list");

  return (
    <div className="w-full h-full overflow-hidden border bg-[hsl(var(--background))] flex flex-col" data-theme={theme}>
      <div className="w-full border-b bg-[hsl(var(--background))] px-3 py-2 md:px-5">
        <div className={cn("flex flex-col gap-2", "md:flex-row md:items-center md:justify-between md:h-[40px]")}>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base md:text-sm font-semibold">{pageTitle}</h1>
            {pageSubtitle ? <p className="text-[11px] md:text-xs text-muted-foreground">{pageSubtitle}</p> : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {viewKey !== "list" ? (
              <Button variant="outline" className="rounded-none h-8" onClick={goList}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            ) : null}

            <Button variant="outline" className="rounded-none h-8" onClick={openPdfList}>
              <FileText className="h-4 w-4 mr-2" />
              PDFList
            </Button>

            <Button className="rounded-none h-8" onClick={openAdd}>
              <SquarePlus className="h-4 w-4 mr-2" />
              Add Role
            </Button>

          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {viewKey === "list" && (
          <RolesGrid
            rows={rows}
            selectedUid={selected?.uid}
            onPick={(r) => setSelected(r)}
            onRowAction={onRowAction}
            onDelete={onDelete}
          />
        )}

        {viewKey === "pdf_list" && <RolePdfListDummy onBack={goList} />}
        {viewKey === "pdf_view" && <RolePdfViewDummy role={selected} onBack={goList} />}
        {viewKey === "auth" && <RoleAuthorise role={selected} onBack={goList} />}
      </div>

      <RoleFormDrawer open={drawerOpen} onOpenChange={setDrawerOpen} mode={drawerMode} role={drawerRole} onSaved={onSaved} />
    </div>
  );
}
