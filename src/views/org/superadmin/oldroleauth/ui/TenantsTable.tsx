// src/views/org/superadmin/roleauth/ui/TenantsTable.tsx
import type { PageMeta, TenantRow } from "../roleauth.types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function TenantsTable(props: {
  loading: boolean;
  meta: PageMeta;
  items: TenantRow[];
  onAssign: (t: TenantRow) => void;
}) {
  const { loading, meta, items, onAssign } = props;

  return (
    <Card className="p-3">
      <div className="text-sm text-muted-foreground mb-2">
        Showing {items.length} of {meta.count}
      </div>

      <div className="w-full overflow-auto">
        <table className="w-full text-sm">
          <thead className="text-left border-b">
            <tr className="[&>th]:py-2 [&>th]:px-2">
              <th>Tenant</th>
              <th>Org</th>
              <th>User</th>
              <th>Email</th>
              <th>Modules</th>
              <th>SuperAdmin</th>
              <th className="w-[120px]">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {items.map((t) => (
              <tr key={t.tenant_id} className="[&>td]:py-2 [&>td]:px-2 align-top">
                <td className="font-medium">{t.tenant_id}</td>
                <td className="max-w-[220px] truncate">{t.org_name || "-"}</td>
                <td className="max-w-[220px] truncate">
                  {t.display_name} <span className="text-muted-foreground">#{t.user_id}</span>
                </td>
                <td className="max-w-[260px] truncate">{t.email}</td>
                <td>{t.modules_count}</td>
                <td>
                  {t.superadmin_exists ? (
                    <div className="flex items-center gap-2">
                      <Badge variant="default">Exists</Badge>
                      <span className="text-xs text-muted-foreground">
                        {t.superadmin_status || ""}
                      </span>
                    </div>
                  ) : (
                    <Badge variant="secondary">Missing</Badge>
                  )}
                </td>
                <td>
                  <Button
                    size="sm"
                    disabled={loading}
                    onClick={() => onAssign(t)}
                    className="w-full"
                  >
                    Assign
                  </Button>
                </td>
              </tr>
            ))}

            {!loading && items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-muted-foreground">
                  No tenants found
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Card>
  );
}