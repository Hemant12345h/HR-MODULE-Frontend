// src/views/org/superadmin/formbuilder/parts/TemplatePicker.tsx
"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import type { TemplateRow } from "../formbuilder.types";

export default function TemplatePicker({
  templates,
  activeUuid,
  onSelect,
  loading,
}: {
  templates: TemplateRow[];
  activeUuid: string;
  onSelect: (t: TemplateRow | null) => void;
  loading?: boolean;
}) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return templates;
    return templates.filter((t) => {
      const hay = `${t.module_key} ${t.form_key} ${t.title ?? ""}`.toLowerCase();
      return hay.includes(s);
    });
  }, [templates, q]);

  return (
    <div className="h-full min-h-0 flex flex-col gap-2">
      <div className="flex items-center p-2 gap-2">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-2 top-2.5 text-muted-foreground" />
          <input
            className="w-full pl-8 pr-2 py-2 text-sm border bg-background"
            placeholder="Search forms..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={() => onSelect(null)} disabled={loading}>
          Clear
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto border-t">
        {filtered.length === 0 ? (
          <div className="p-3 text-sm text-muted-foreground">No forms</div>
        ) : (
          <div className="divide-y">
            {filtered.map((t) => {
              const active = t.form_uuid === activeUuid;
              return (
                <button
                  key={t.form_uuid}
                  onClick={() => onSelect(t)}
                  className={cn(
                    "w-full text-left hover:bg-muted/50",
                    active && "bg-muted",
                  )}
                >
                  <div className="text-sm font-semibold">
                    {t.module_key}.{t.form_key}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    v{t.version_no ?? 1} • {t.status_key ?? "active"}
                  </div>
                  {t.title ? <div className="text-xs mt-1">{t.title}</div> : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
