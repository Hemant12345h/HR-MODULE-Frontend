// peoplehr/recruitment/recruitment/interviewsfeedback/InterviewFeedbackForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";

import DynamicForm from "@/compos/DynamicForms/DynamicForm";
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

import AddRowTablePro from "@/compos/AddRowTablePro/AddRowTablePro";
import type { AddRowColumn, AddRowRecord } from "@/compos/AddRowTablePro/types";

export const formMeta = {
  title: "Interview Feedback",
  subtitle: "Capture structured evaluation: competencies + rating + recommendation.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit" | "clone"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `r_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export default function InterviewFeedbackForm({ row, action, onClose, onTitleChange }: Props) {
  const [form, setForm] = useState<Record<string, FieldValue>>({});
  const [scores, setScores] = useState<AddRowRecord[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") onTitleChange("New Interview Feedback", "Create interview feedback entry for a round.");
    else if (action === "clone") onTitleChange("Clone Interview Feedback", "Copy feedback and change candidate/round.");
    else onTitleChange(formMeta.title, formMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    const baseCode = (row?.feedbackCode as string) || "";
    const initial: Record<string, FieldValue> = {
      status: (row?.status as FieldValue) ?? "active",
      businessUnit: (row?.businessUnit as FieldValue) ?? "Corporate",

      feedbackCode: action === "clone" && baseCode ? `${baseCode}-COPY` : (row?.feedbackCode as FieldValue) ?? "",
      candidateCode: (row?.candidateCode as FieldValue) ?? "",
      candidateName: (row?.candidateName as FieldValue) ?? "",
      reqCode: (row?.reqCode as FieldValue) ?? "",
      role: (row?.role as FieldValue) ?? "",

      round: (row?.round as FieldValue) ?? "Technical Round 1",
      interviewDate: (row?.interviewDate as FieldValue) ?? "",
      interviewer: (row?.interviewer as FieldValue) ?? "",

      overallScore: (row?.overallScore as FieldValue) ?? 0,
      recommendation: (row?.recommendation as FieldValue) ?? "Proceed",

      strengths: (row?.strengths as FieldValue) ?? "",
      risks: (row?.risks as FieldValue) ?? "",
      notes: (row?.notes as FieldValue) ?? "",
    };

    setForm(initial);

    const existing = (row as any)?.competencies as any[] | undefined;
    if (Array.isArray(existing) && existing.length) {
      setScores(
        existing.map((x, i) => ({
          _id: x?._id || `${uid()}_${i}`,
          competency: x?.competency || "",
          rating: x?.rating ?? 3,
          weight: x?.weight ?? 1,
          remarks: x?.remarks || "",
        }))
      );
    } else {
      setScores([
        { _id: uid(), competency: "Technical Skills", rating: 4, weight: 2, remarks: "Good TS/React basics." },
        { _id: uid(), competency: "Problem Solving", rating: 4, weight: 2, remarks: "Solid approach to unknown tasks." },
        { _id: uid(), competency: "Communication", rating: 3, weight: 1, remarks: "Clear, but can be more crisp." },
      ]);
    }
  }, [row, action]);

  const fields: DynamicField[] = useMemo(() => {
    return [
      { type: "header", label: "Header", name: "h1", col: 12 },

      {
        name: "status",
        label: "Status",
        type: "select",
        col: 2,
        value: form.status ?? "active",
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
      },
      {
        name: "businessUnit",
        label: "Business Unit",
        type: "select",
        col: 3,
        value: form.businessUnit ?? "Corporate",
        options: [
          { label: "Corporate", value: "Corporate" },
          { label: "Operations", value: "Operations" },
          { label: "Manufacturing", value: "Manufacturing" },
          { label: "All Units", value: "All Units" },
        ],
      },
      { name: "feedbackCode", label: "Feedback Code", type: "text", col: 2, value: form.feedbackCode ?? "", placeholder: "FB-00011", required: true },
      { name: "interviewDate", label: "Interview Date", type: "text", col: 2, value: form.interviewDate ?? "", placeholder: "YYYY-MM-DD", required: true },
      { name: "round", label: "Round", type: "text", col: 3, value: form.round ?? "Technical Round 1", required: true },

      { type: "header", label: "Candidate & Requisition", name: "h2", col: 12 },

      { name: "candidateCode", label: "Candidate Code", type: "text", col: 3, value: form.candidateCode ?? "", required: true },
      { name: "candidateName", label: "Candidate Name", type: "text", col: 5, value: form.candidateName ?? "", required: true },
      { name: "reqCode", label: "Requisition Code", type: "text", col: 2, value: form.reqCode ?? "", required: true },
      { name: "role", label: "Role", type: "text", col: 2, value: form.role ?? "", required: true },

      { type: "header", label: "Interviewer", name: "h3", col: 12 },

      { name: "interviewer", label: "Interviewer", type: "text", col: 6, value: form.interviewer ?? "", placeholder: "Name / panel", required: true },
      {
        name: "recommendation",
        label: "Recommendation",
        type: "select",
        col: 3,
        value: form.recommendation ?? "Proceed",
        options: [
          { label: "Proceed", value: "Proceed" },
          { label: "Hold", value: "Hold" },
          { label: "Reject", value: "Reject" },
          { label: "Hire", value: "Hire" },
        ],
      },
      { name: "overallScore", label: "Overall Score", type: "number", col: 3, value: form.overallScore ?? 0, placeholder: "0 - 5" },

      { type: "header", label: "Summary", name: "h4", col: 12 },

      { name: "strengths", label: "Strengths", type: "textarea", col: 6, value: form.strengths ?? "", placeholder: "Strong areas." },
      { name: "risks", label: "Risks / Concerns", type: "textarea", col: 6, value: form.risks ?? "", placeholder: "Red flags." },
      { name: "notes", label: "Notes", type: "textarea", col: 12, value: form.notes ?? "", placeholder: "Extra notes (audit)."},
    ];
  }, [form]);

  const cols: AddRowColumn[] = useMemo(
    () => [
      { key: "competency", label: "Competency", type: "text", required: true, grid: "minmax(260px,1fr)", placeholder: "Technical Skills" },
      {
        key: "rating",
        label: "Rating (1-5)",
        type: "number",
        required: true,
        grid: "160px",
      },
      {
        key: "weight",
        label: "Weight",
        type: "number",
        required: true,
        grid: "140px",
      },
      { key: "remarks", label: "Remarks", type: "text", grid: "minmax(260px,1fr)", placeholder: "Optional" },
    ],
    []
  );

  const validateRow = (r: AddRowRecord) => {
    const e: Record<string, string> = {};
    if (!String(r.competency || "").trim()) e.competency = "Required";
    const rating = Number(r.rating ?? 0);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) e.rating = "1-5";
    const w = Number(r.weight ?? 0);
    if (!Number.isFinite(w) || w <= 0) e.weight = "> 0";
    return e;
  };

  const recomputeOverall = (rows: AddRowRecord[]) => {
    const totalW = rows.reduce((s, r) => s + (Number(r.weight) || 0), 0);
    if (!totalW) return 0;
    const sum = rows.reduce((s, r) => s + (Number(r.rating) || 0) * (Number(r.weight) || 0), 0);
    const avg = sum / totalW;
    return Math.max(0, Math.min(5, Number(avg.toFixed(2))));
  };

  const submitForm = () => {
    const feedbackCode = String(form.feedbackCode || "").trim();
    const cand = String(form.candidateName || "").trim();
    const req = String(form.reqCode || "").trim();
    const round = String(form.round || "").trim();
    const date = String(form.interviewDate || "").trim();
    const interviewer = String(form.interviewer || "").trim();

    if (!feedbackCode || !cand || !req || !round || !date || !interviewer) {
      toast.error("Feedback Code, Candidate, Req, Round, Date, Interviewer are required.");
      return;
    }

    if (!scores.length || scores.some((x) => Object.keys(validateRow(x)).length)) {
      toast.error("Fix competency rows (Competency + Rating 1-5 + Weight required).");
      return;
    }

    const overallScore = recomputeOverall(scores);

    const payload = {
      ...form,
      overallScore,
      competencies: scores.map((r, i) => ({ sno: i + 1, ...r })),
    };

    toast.success(action === "new" || action === "clone" ? "Feedback saved." : "Feedback updated.");
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          <DynamicForm
            layout={12}
            fields={fields}
            onChange={(name, value) => setForm((prev) => ({ ...prev, [name]: value }))}
          />

          <AddRowTablePro
            title="Competency Scoring"
            subtitle="Rate competencies with weight to compute overall score."
            columns={cols}
            rows={scores}
            onChange={(next) => {
              setScores(next);
              const overallScore = recomputeOverall(next);
              setForm((p) => ({ ...p, overallScore }));
            }}
            createEmptyRow={() => ({
              competency: "",
              rating: 3,
              weight: 1,
              remarks: "",
            })}
            validateRow={validateRow}
            maxRows={100}
            showSno
          />

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={() => onClose?.()}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submitForm}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(InterviewFeedbackForm as any).formMeta = formMeta;
