// src/views/org/superadmin/roleauth/roleauth.tsx
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { apiErrMsg } from "@/api/http";
import { listTenants } from "./roleauth.api";
import type { TenantRow, TenantsListResponse } from "./roleauth.types";
import { TenantsTable } from "./ui/TenantsTable";
import { PermissionsEditor } from "./ui/PermissionsEditor";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type View =
  | { mode: "list" }
  | { mode: "assign"; tenant: TenantRow };

export default function RoleAuthPage() {
  const [view, setView] = useState<View>({ mode: "list" });

  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState({ limit: 20, offset: 0 });
  const [data, setData] = useState<TenantsListResponse>({
    meta: { limit: 20, offset: 0, count: 0 },
    items: [],
  });

  const canPrev = page.offset > 0;
  const canNext = page.offset + page.limit < (data.meta.count || 0);

  async function load() {
    setLoading(true);
    try {
      const res = await listTenants({ q, limit: page.limit, offset: page.offset });
      setData(res);
    } catch (e) {
      toast.error(apiErrMsg(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (view.mode !== "list") return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.mode, page.limit, page.offset]);

  // simple debounce for search
  useEffect(() => {
    if (view.mode !== "list") return;
    const t = setTimeout(() => {
      setPage((p) => ({ ...p, offset: 0 }));
      load();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, view.mode]);

  const title = useMemo(() => {
    if (view.mode === "list") return "SuperAdmin Role Auth";
    return `Assign SuperAdmin • Tenant ${view.tenant.tenant_id}`;
  }, [view]);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-lg font-semibold">{title}</div>

        {view.mode === "assign" ? (
          <Button variant="outline" onClick={() => setView({ mode: "list" })}>
            Back
          </Button>
        ) : null}
      </div>

      {view.mode === "list" ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search tenant / email / org..."
              className="max-w-md"
            />
            <Button variant="outline" onClick={() => load()} disabled={loading}>
              Refresh
            </Button>

            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="outline"
                disabled={!canPrev || loading}
                onClick={() => setPage((p) => ({ ...p, offset: Math.max(0, p.offset - p.limit) }))}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                disabled={!canNext || loading}
                onClick={() => setPage((p) => ({ ...p, offset: p.offset + p.limit }))}
              >
                Next
              </Button>
            </div>
          </div>

          <TenantsTable
            loading={loading}
            meta={data.meta}
            items={data.items}
            onAssign={(t) => setView({ mode: "assign", tenant: t })}
          />
        </div>
      ) : (
        <PermissionsEditor
          tenant={view.tenant}
          onDone={() => {
            setView({ mode: "list" });
            load();
          }}
        />
      )}
    </div>
  );
}