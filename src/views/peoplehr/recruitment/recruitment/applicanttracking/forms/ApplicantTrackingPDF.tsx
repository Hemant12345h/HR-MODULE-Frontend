// peoplehr/recruitment/recruitment/applicanttracking/ApplicantTrackingPDF.tsx
"use client";

import type { RowData } from "@/compos/DataTablePro/types";
import { FileText, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ApplicantPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

export default function ApplicantTrackingPDF({ row }: ApplicantPdfProps) {
  const code = (row?.candidateCode as string) || "—";
  const name = (row?.candidateName as string) || "Applicant";
  const req = (row?.reqCode as string) || "—";
  const stage = (row?.stage as string) || "—";

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-6 rounded-none">
          <div className="flex items-start justify-between gap-3 border-b pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <div className="flex flex-col">
                <div className="text-sm font-semibold">
                  Applicant PDF (Dummy) — {code} / {name}
                </div>
                <div className="text-xs text-muted-foreground">
                  Req: {req} • Stage: {stage}
                </div>
              </div>
            </div>

            <span className={cn("border px-2 py-1 text-xs text-muted-foreground rounded-none")}>Preview</span>
          </div>

          <div className="mt-4 text-xs text-muted-foreground flex items-start gap-2">
            <Info className="w-4 h-4 mt-[2px]" />
            <div className="space-y-2">
              <p>Placeholder. Replace with printable layout / PDF renderer.</p>
              <p>Recommended: candidate summary + pipeline history + activity log + decision + signatures.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(ApplicantTrackingPDF as any).formMeta = {
  title: "Applicant PDF",
  subtitle: "Print or download applicant details.",
};
