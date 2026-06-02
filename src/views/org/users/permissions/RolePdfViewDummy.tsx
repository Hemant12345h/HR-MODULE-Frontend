// erp-frontend/src/views/org/users/permissions/roles/RolePdfViewDummy.tsx
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// ✅ Inline minimal type (since you don't have roles.types yet)
export type RoleView = {
  uid?: string | null;
  role_name?: string | null;
  // keep it flexible for later fields
  [key: string]: any;
};

export const formMeta = {
  title: "Role — PDF View",
  subtitle: "Dummy screen — users assigned to selected role (later: proper PDF/preview).",
};

type Props = {
  role: RoleView | null;
  onBack: () => void;
};

export default function RolePdfViewDummy({ role, onBack }: Props) {
  return (
    <div className="p-3 md:p-5">
      <Card className="rounded-none border p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">PDF View (Dummy)</div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Selected Role: <span className="font-semibold">{role?.role_name || "—"}</span>
              {role?.uid ? <span className="ml-2">({role.uid})</span> : null}
            </div>
          </div>
          <Button variant="outline" className="rounded-none h-8" onClick={onBack}>
            Back
          </Button>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">
          Placeholder area. Next iteration: show assigned users table + edit role name + export PDF.
        </div>
      </Card>
    </div>
  );
}

(RolePdfViewDummy as any).formMeta = formMeta;