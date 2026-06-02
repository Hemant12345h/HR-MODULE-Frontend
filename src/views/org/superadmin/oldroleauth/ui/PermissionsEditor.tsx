// src/views/org/superadmin/roleauth/ui/PermissionsEditor.tsx
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { apiErrMsg } from "@/api/http";
import type { RoleOption, TenantRow } from "../roleauth.types";
import { getRoleOptions, savePermissions } from "../roleauth.api";
import { groupOptions, parseActions } from "../roleauth.utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type SelMap = Record<string, Set<string>>; // option_uuid -> action_keys set

export function PermissionsEditor(props: { tenant: TenantRow; onDone: () => void }) {
  const { tenant, onDone } = props;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");

  const [allowedModules, setAllowedModules] = useState<string[]>([]);
  const [options, setOptions] = useState<RoleOption[]>([]);
  const [sel, setSel] = useState<SelMap>({});

  async function load() {
    setLoading(true);
    try {
      const res = await getRoleOptions({ tenant_id: tenant.tenant_id, user_id: tenant.user_id });
      setAllowedModules(res.allowed_modules || []);
      setOptions(res.options || []);

      const next: SelMap = {};
      for (const o of res.options || []) {
        next[o.uuid] = new Set((o.selected_actions || []).map((x) => String(x || "").toLowerCase()));
      }
      setSel(next);
    } catch (e) {
      toast.error(apiErrMsg(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant.tenant_id, tenant.user_id]);

  const filtered = useMemo(() => {
    if (!q.trim()) return options;
    const qq = q.trim().toLowerCase();
    return options.filter((o) => {
      const blob = `${o.module_name} ${o.mainmenu} ${o.menu_group} ${o.submenulabel}`.toLowerCase();
      return blob.includes(qq);
    });
  }, [options, q]);

  const grouped = useMemo(() => groupOptions(filtered), [filtered]);

  function toggleAction(optionUUID: string, actionKey: string, on: boolean) {
    setSel((prev) => {
      const next: SelMap = { ...prev };
      const s = new Set(next[optionUUID] || []);
      if (on) s.add(actionKey);
      else s.delete(actionKey);
      next[optionUUID] = s;
      return next;
    });
  }

  function setAllForOption(optionUUID: string, actionKeys: string[], on: boolean) {
    setSel((prev) => {
      const next: SelMap = { ...prev };
      const s = new Set(next[optionUUID] || []);
      for (const k of actionKeys) {
        if (on) s.add(k);
        else s.delete(k);
      }
      next[optionUUID] = s;
      return next;
    });
  }

  async function onSave() {
    setSaving(true);
    try {
      const permissions = Object.entries(sel)
        .map(([option_uuid, setv]) => ({
          option_uuid,
          actions: Array.from(setv.values()),
        }))
        .filter((x) => x.actions.length > 0);

      const res = await savePermissions({
        tenant_id: tenant.tenant_id,
        user_id: tenant.user_id,
        body: { permissions },
      });

      if (res.created) toast.success("SuperAdmin created and permissions saved");
      else toast.success("Permissions saved");

      onDone();
    } catch (e) {
      toast.error(apiErrMsg(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="font-semibold">
              Tenant <span className="text-muted-foreground">{tenant.tenant_id}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              {tenant.org_name || "-"} • {tenant.display_name} ({tenant.email}) • user_id #{tenant.user_id}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge variant={tenant.superadmin_exists ? "default" : "secondary"}>
                SuperAdmin: {tenant.superadmin_exists ? "Exists" : "Missing"}
              </Badge>
              <Badge variant="outline">Allowed modules: {allowedModules.length}</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => load()} disabled={loading || saving}>
              Refresh
            </Button>
            <Button onClick={onSave} disabled={loading || saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <Separator className="my-3" />

        <div className="flex items-center gap-2">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search menu / group / label..."
            className="max-w-md"
          />
          {loading ? <div className="text-sm text-muted-foreground">Loading...</div> : null}
        </div>
      </Card>

      <Card className="p-3">
        {grouped.length === 0 && !loading ? (
          <div className="py-8 text-center text-muted-foreground">No options</div>
        ) : (
          <div className="space-y-5">
            {grouped.map((g) => (
              <div key={`${g.module_name}__${g.mainmenu}__${g.menu_group}`} className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="font-semibold">{g.module_name}</div>
                  <Badge variant="outline">{g.mainmenu}</Badge>
                  {g.menu_group ? <Badge variant="secondary">{g.menu_group}</Badge> : null}
                  <span className="text-xs text-muted-foreground ml-auto">{g.items.length} items</span>
                </div>

                <div className="space-y-2">
                  {g.items.map((o) => {
                    const acts = parseActions(o.actions);
                    const actionKeys = acts.map((a) => a.key);
                    const current = sel[o.uuid] || new Set<string>();
                    const allOn = actionKeys.length > 0 && actionKeys.every((k) => current.has(k));

                    return (
                      <div
                        key={o.uuid}
                        className="rounded-md border p-3 flex flex-col gap-2"
                      >
                        <div className="flex flex-wrap items-start gap-2">
                          <div className="font-medium">{o.submenulabel}</div>
                          <span className="text-xs text-muted-foreground">
                            {o.menu_group ? `• ${o.menu_group}` : ""}
                          </span>

                          <div className="ml-auto flex items-center gap-2">
                            {acts.length ? (
                              <>
                                <Checkbox
                                  checked={allOn}
                                  onCheckedChange={(v) =>
                                    setAllForOption(o.uuid, actionKeys, Boolean(v))
                                  }
                                />
                                <span className="text-xs text-muted-foreground">All</span>
                              </>
                            ) : (
                              <span className="text-xs text-muted-foreground">No actions</span>
                            )}
                          </div>
                        </div>

                        {acts.length ? (
                          <div className="flex flex-wrap gap-3">
                            {acts.map((a) => (
                              <label
                                key={a.key}
                                className="flex items-center gap-2 text-sm cursor-pointer select-none"
                              >
                                <Checkbox
                                  checked={current.has(a.key)}
                                  onCheckedChange={(v) =>
                                    toggleAction(o.uuid, a.key, Boolean(v))
                                  }
                                />
                                <span>{a.label}</span>
                              </label>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                <Separator className="mt-4" />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}