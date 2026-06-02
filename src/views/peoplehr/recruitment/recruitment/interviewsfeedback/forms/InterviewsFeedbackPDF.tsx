// peoplehr/recruitment/recruitment/interviewsfeedback/InterviewsFeedbackPDF.tsx
"use client";

import type { RowData } from "@/compos/DataTablePro/types";
import { FileText, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FeedbackPdfProps {
  row?: RowData | null;
  onClose?: () => void;
}

export default function InterviewsFeedbackPDF({ row }: FeedbackPdfProps) {
  const code = (row?.feedbackCode as string) || "—";
  const cand = (row?.candidateName as string) || "Candidate";
  const req = (row?.reqCode as string) || "—";
  const round = (row?.round as string) || "—";
  const reco = (row?.recommendation as string) || "—";

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-6 rounded-none">
          <div className="flex items-start justify-between gap-3 border-b pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              <div className="flex flex-col">
                <div className="text-sm font-semibold">
                  Interview Feedback PDF (Dummy) — {code} / {cand}
                </div>
                <div className="text-xs text-muted-foreground">
                  Req: {req} • Round: {round} • Recommendation: {reco}
                </div>
              </div>
            </div>

            <span className={cn("border px-2 py-1 text-xs text-muted-foreground rounded-none")}>Preview</span>
          </div>

          <div className="mt-4 text-xs text-muted-foreground flex items-start gap-2">
            <Info className="w-4 h-4 mt-[2px]" />
            <div className="space-y-2">
              <p>Placeholder. Replace with printable layout / PDF renderer.</p>
              <p>Recommended: header + competency table + overall score + recommendation + signatures.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(InterviewsFeedbackPDF as any).formMeta = {
  title: "Feedback PDF",
  subtitle: "Print or download interview feedback.",
};
