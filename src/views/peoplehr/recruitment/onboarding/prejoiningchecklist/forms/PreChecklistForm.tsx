// peoplehr/onboarding/prechecklist/PreChecklistForm.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { Building2, Briefcase, CalendarClock, User, Save } from "lucide-react";

import SmartDateTimePicker from "@/compos/other/SmartDateTimePicker";
import SmartSelect, { type SmartOption } from "@/compos/other/SmartSelect";
import IconButton from "@/compos/other/IconButton";

export const formMeta = {
  title: "Pre-Joining Checklist Execution",
  subtitle:
    "Header is read-only. Tick items done with done-by, done date-time, and remarks.",
};

type Props = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

function uid() {
  // @ts-ignore
  return (
    (globalThis.crypto?.randomUUID?.() as string) ||
    `r_${Date.now()}_${Math.random().toString(16).slice(2)}`
  );
}

type ChecklistItem = {
  _id: string;
  sno: number;
  item: string;
  category: string;
  mandatory: "yes" | "no";

  done: boolean; // checkbox
  doneOn: string; // "yyyy-MM-dd HH:mm"
  doneBy: string;
  remarks: string;

  saved: boolean; // row-level save lock
};

const TEMPLATES = [
  { label: "PJC-0007 • Corporate – Standard Joiner", value: "PJC-0007" },
  { label: "PJC-0011 • Ops – Field Staff", value: "PJC-0011" },
];

const TEMPLATE_POINTS: Record<
  string,
  { item: string; category: string; mandatory: "yes" | "no" }[]
> = {
  "PJC-0007": [
    { item: "Aadhaar Card Copy", category: "Document", mandatory: "yes" },
    { item: "PAN Card Copy", category: "Document", mandatory: "yes" },
    { item: "Education Certificates", category: "Document", mandatory: "yes" },
    { item: "Bank Account Details", category: "Payroll", mandatory: "yes" },
    {
      item: "Signed Offer Acceptance",
      category: "Compliance",
      mandatory: "yes",
    },
    {
      item: "NDA / Policy Acknowledgement",
      category: "Compliance",
      mandatory: "yes",
    },
  ],
  "PJC-0011": [
    { item: "Aadhaar Card Copy", category: "Document", mandatory: "yes" },
    { item: "PAN Card Copy", category: "Document", mandatory: "yes" },
    {
      item: "Medical Fitness Certificate",
      category: "Compliance",
      mandatory: "yes",
    },
    {
      item: "Police Verification (if required)",
      category: "Compliance",
      mandatory: "no",
    },
    { item: "Safety Training Proof", category: "Security", mandatory: "yes" },
    { item: "IT Access Request", category: "IT Access", mandatory: "yes" },
  ],
};

function nowLocalDateTimeSpace() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`; // "yyyy-MM-dd HH:mm"
}

export default function PreChecklistForm({
  row,
  action,
  onClose,
  onTitleChange,
}: Props) {
  // header (read-only)
  const hdr = useMemo(() => {
    return {
      status: String((row?.status as any) || "open"), // display-only here
      businessUnit: String((row?.businessUnit as any) || "Corporate"),

      execCode: String((row as any)?.execCode || ""),
      offerCode: String((row as any)?.offerCode || ""),
      candidateCode: String((row as any)?.candidateCode || ""),
      candidateName: String((row as any)?.candidateName || ""),
      candidateEmail: String((row as any)?.candidateEmail || ""),
      owner: String((row as any)?.owner || "HR Ops"),
      joiningDate: String((row as any)?.joiningDate || ""),

      templateCode: String((row as any)?.templateCode || "PJC-0007"),
      notes: String((row as any)?.notes || ""),
    };
  }, [row]);

  const doneByOptions: SmartOption[] = useMemo(() => {
    const base = [
      hdr.owner ? { label: hdr.owner, value: hdr.owner } : null,
      { label: "HR Ops", value: "HR Ops" },
      { label: "Recruiter", value: "Recruiter" },
      { label: "IT Team", value: "IT Team" },
      { label: "Admin", value: "Admin" },
      { label: "Candidate", value: "Candidate" },
    ].filter(Boolean) as SmartOption[];
    const seen = new Set<string>();
    return base.filter((x) =>
      seen.has(x.value) ? false : (seen.add(x.value), true)
    );
  }, [hdr.owner]);

  const [items, setItems] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    if (!onTitleChange) return;
    onTitleChange(formMeta.title, formMeta.subtitle);
  }, [onTitleChange]);

  useEffect(() => {
    // load from existing row.items if present, else from template
    const existing = (row as any)?.items as any[] | undefined;

    if (Array.isArray(existing) && existing.length) {
      setItems(
        existing.map((x, i) => ({
          _id: String(x?._id || `${uid()}_${i}`),
          sno: Number(x?.sno ?? i + 1),
          item: String(x?.item || ""),
          category: String(x?.category || "Document"),
          mandatory: (String(x?.mandatory || "yes").toLowerCase() === "no"
            ? "no"
            : "yes") as "yes" | "no",

          done: Boolean(
            x?.done ?? String(x?.status || "").toLowerCase() === "done"
          ),
          doneOn: String(x?.doneOn || x?.receivedOn || nowLocalDateTimeSpace()),
          doneBy: String(x?.doneBy || x?.verifiedBy || ""),
          remarks: String(x?.remarks || ""),

          saved: Boolean(x?.saved ?? (x?.doneOn && x?.doneBy)),
        }))
      );
      return;
    }

    const tpl = String(hdr.templateCode || "PJC-0007");
    const points = TEMPLATE_POINTS[tpl] || TEMPLATE_POINTS["PJC-0007"];

    setItems(
      points.map((p, idx) => ({
        _id: uid(),
        sno: idx + 1,
        item: p.item,
        category: p.category,
        mandatory: p.mandatory,
        done: false,
        doneOn: nowLocalDateTimeSpace(),
        doneBy: hdr.owner || "HR Ops",
        remarks: "",
        saved: false,
      }))
    );
  }, [row, hdr.templateCode, hdr.owner]);

  const updateItem = (idx: number, patch: Partial<ChecklistItem>) => {
    setItems((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, ...patch } : r))
    );
  };

  const saveItem = (idx: number) => {
    const r = items[idx];

    if (r.saved) return;

    if (!r.done) return toast.error("Tick the checkbox to mark as done.");
    const doneBy = String(r.doneBy || "").trim();
    const doneOn = String(r.doneOn || "").trim();
    if (!doneBy) return toast.error("Done By is required.");
    if (!doneOn) return toast.error("Done Date-Time is required.");

    setItems((prev) =>
      prev.map((x, i) =>
        i === idx ? { ...x, doneBy, doneOn, saved: true } : x
      )
    );
    toast.success("Item saved.");
  };

  const derived = useMemo(() => {
    const total = items.length;

    // progress should come from checkbox ticked count (NOT saved)
    const ticked = items.filter((x) => !!x.done).length;
    const pct = total ? Math.round((ticked / total) * 100) : 0;

    // saved+done = actual confirmed completion
    const savedDone = items.filter((x) => x.saved && x.done).length;

    const mandatoryTotal = items.filter((x) => x.mandatory === "yes").length;
    const mandatoryDone = items.filter(
      (x) => x.mandatory === "yes" && x.saved && x.done
    ).length;

    return {
      total,
      ticked,
      pct,
      savedDone,
      done: savedDone,
      mandatoryTotal,
      mandatoryDone,
    };
  }, [items]);

  const submit = () => {
    if (!items.length) return toast.error("Checklist items are empty.");

    // if any item is ticked but not saved -> block
    const unsavedTicked = items.find((x) => x.done && !x.saved);
    if (unsavedTicked) return toast.error("Save the ticked items first.");

    const payload = {
      ...hdr,
      items: items.map((x) => ({
        _id: x._id,
        sno: x.sno,
        item: x.item,
        category: x.category,
        mandatory: x.mandatory,
        done: x.done,
        doneOn: x.done ? x.doneOn : "",
        doneBy: x.done ? x.doneBy : "",
        remarks: x.remarks || "",
      })),
      totalItems: derived.total,
      doneItems: derived.done,
      mandatoryTotal: derived.mandatoryTotal,
      mandatoryDone: derived.mandatoryDone,
    };

    toast.success("Pre-joining checklist updated.");
  };

  const InfoField = ({
    label,
    value,
    col = "col-span-12 md:col-span-3",
  }: {
    label: string;
    value: any;
    col?: string;
  }) => {
    return (
      <div className={cn("border bg-[hsl(var(--card))] p-3 rounded-none", col)}>
        <div className="text-[11px] text-muted-foreground">{label}</div>
        <div className="mt-1 text-[12px] font-medium text-foreground break-words">
          {String(value ?? "—")}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] px-4 py-4 md:px-6 md:py-5 flex flex-col gap-4 rounded-none">
          {/* HEADER */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {hdr.candidateCode} • {hdr.candidateName}
              </div>
              <div className="text-[12px] text-muted-foreground mt-0.5">
                Active:{" "}
                <span className="text-foreground font-medium">
                  Pre Joining Checklist
                </span>{" "}
                • Progress:{" "}
                <span className="text-foreground font-medium">
                  {derived.pct}%
                </span>
              </div>
            </div>
          </div>

          {/* READ-ONLY HEADER */}
          <div className="grid grid-cols-12 gap-3">
            <InfoField
              label="Status"
              value={hdr.status}
              col="col-span-12 md:col-span-2"
            />
            <InfoField
              label="Business Unit"
              value={hdr.businessUnit}
              col="col-span-12 md:col-span-3"
            />
            <InfoField
              label="Execution Code"
              value={hdr.execCode || "—"}
              col="col-span-12 md:col-span-2"
            />
            <InfoField
              label="Offer Code"
              value={hdr.offerCode || "—"}
              col="col-span-12 md:col-span-2"
            />
            <InfoField
              label="Joining Date"
              value={hdr.joiningDate || "—"}
              col="col-span-12 md:col-span-3"
            />

            <InfoField
              label="Candidate Code"
              value={hdr.candidateCode || "—"}
              col="col-span-12 md:col-span-2"
            />
            <InfoField
              label="Candidate Name"
              value={hdr.candidateName || "—"}
              col="col-span-12 md:col-span-4"
            />
            <InfoField
              label="Candidate Email"
              value={hdr.candidateEmail || "—"}
              col="col-span-12 md:col-span-3"
            />
            <InfoField
              label="Owner"
              value={hdr.owner || "—"}
              col="col-span-12 md:col-span-3"
            />

            <InfoField
              label="Checklist Template"
              value={hdr.templateCode || "—"}
              col="col-span-12 md:col-span-6"
            />

            {hdr.notes ? (
              <div className="col-span-12 border bg-[hsl(var(--background))] p-3 rounded-none">
                <div className="text-[11px] text-muted-foreground">Notes</div>
                <div className="mt-1 text-[12px] text-foreground whitespace-pre-wrap">
                  {hdr.notes}
                </div>
              </div>
            ) : null}
          </div>

          {/* CHECKLIST TABLE */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="text-sm font-semibold">
                  Pre-Joining Checklist
                </div>
                <div className="text-[12px] text-muted-foreground mt-0.5">
                  Done:{" "}
                  <span className="text-foreground font-medium">
                    {derived.done}
                  </span>{" "}
                  / {derived.total} • Mandatory:{" "}
                  <span className="text-foreground font-medium">
                    {derived.mandatoryDone}
                  </span>{" "}
                  / {derived.mandatoryTotal}
                </div>
              </div>
            </div>

            <div className="mt-3 border rounded-none overflow-hidden">
              <div className="w-full overflow-auto">
                <table className="w-full border-collapse text-[12px]">
                  <thead className="bg-[hsl(var(--background))]">
                    <tr>
                      <th className="border p-2 text-left w-[60px]">S.No</th>
                      <th className="border p-2 text-left min-w-[220px]">
                        Checklist Point
                      </th>
                      <th className="border p-2 text-left w-[160px]">
                        Category
                      </th>
                      <th className="border p-2 text-left w-[110px]">
                        Mandatory
                      </th>
                      <th className="border p-2 text-left w-[90px]">Done</th>
                      <th className="border p-2 text-left w-[210px]">
                        Done Date-Time
                      </th>
                      <th className="border p-2 text-left w-[400px]">
                        Done By
                      </th>
                      <th className="border p-2 text-left min-w-[260px]">
                        Remarks
                      </th>
                      <th className="border p-2 text-left w-[70px]"></th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.map((r, idx) => {
                      const enabled = !r.saved; // allow updating only until saved
                      return (
                        <tr
                          key={r._id}
                          className={cn(r.saved ? "opacity-60" : "")}
                        >
                          <td className="border p-2">{r.sno}</td>
                          <td className="border p-2 font-medium">{r.item}</td>
                          <td className="border p-2">{r.category}</td>
                          <td className="border p-2">
                            {r.mandatory === "yes" ? "Yes" : "No"}
                          </td>

                          <td className="border p-2">
                            <input
                              type="checkbox"
                              checked={r.done}
                              disabled={!enabled}
                              onChange={(e) =>
                                updateItem(idx, { done: e.target.checked })
                              }
                              className="h-4 w-4"
                            />
                          </td>

                          <td className="border p-2">
                            <div className="border rounded-none px-2 h-8 flex items-center">
                              <SmartDateTimePicker
                                value={r.doneOn}
                                placeholder="Select..."
                                disabled={!enabled || !r.done}
                                gap={15}
                                onChange={(v) => updateItem(idx, { doneOn: v })}
                              />
                            </div>
                          </td>

                          <td className="border p-2">
                            <div className="border rounded-none px-2 h-8 flex items-center">
                              <SmartSelect
                                type="single"
                                value={r.doneBy || ""}
                                options={doneByOptions}
                                placeholder="Select person..."
                                disabled={!enabled || !r.done}
                                onChange={(v) =>
                                  updateItem(idx, { doneBy: String(v || "") })
                                }
                              />
                            </div>
                          </td>

                          <td className="border p-2">
                            <Input
                              value={r.remarks || ""}
                              disabled={!enabled || !r.done}
                              onChange={(e) =>
                                updateItem(idx, { remarks: e.target.value })
                              }
                              placeholder="Optional"
                              className="rounded-none h-8 text-[12px]"
                            />
                          </td>

                          <td className="border p-2">
                            {r.saved ? (
                              <div className="text-[12px] font-medium">✓</div>
                            ) : (
                              <IconButton
                                title="Save"
                                onClick={() => saveItem(idx)}
                                disabled={!enabled}
                                className="rounded-none"
                              >
                                <Save className="w-4 h-4" />
                              </IconButton>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {!items.length ? (
                      <tr>
                        <td
                          className="border p-3 text-[12px] text-muted-foreground"
                          colSpan={9}
                        >
                          No checklist points found.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end mt-4 gap-3">
              <Button
                variant="outline"
                className="rounded-none"
                onClick={() => onClose?.()}
              >
                Cancel
              </Button>
              <Button className="rounded-none" onClick={submit}>
                Save
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(PreChecklistForm as any).formMeta = formMeta;
