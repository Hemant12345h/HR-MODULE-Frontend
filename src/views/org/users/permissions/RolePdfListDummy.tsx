// erp-frontend/src/views/org/users/permissions/roles/RolePdfListDummy.tsx
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const formMeta = {
  title: "Roles — PDF List",
  subtitle: "Dummy screen — we'll wire real PDF list/export later.",
};

export default function RolePdfListDummy({ onBack }: { onBack: () => void }) {
  return (
    <div className="p-3 md:p-5">
      <Card className="rounded-none border p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">PDF List (Dummy)</div>
            <div className="text-[11px] text-muted-foreground mt-1">Later: list of generated PDFs, filters, download/preview.</div>
          </div>
          <Button variant="outline" className="rounded-none h-8" onClick={onBack}>
            Back
          </Button>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">Placeholder area.</div>
      </Card>
    </div>
  );
}

(RolePdfListDummy as any).formMeta = formMeta;
