"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { useFormBuilder } from "../store/useFormBuilder";
import type { FieldSchema } from "../types/form.types";
import type { ChecklistChoice, ChecklistRow } from "./checklist.types";
import {
  normalizeChecklistChoices,
  normalizeChecklistRows,
} from "./checklist.utils";

export default function ChecklistEditor({
  field,
}: {
  field: FieldSchema & any;
}) {
  const updateField = useFormBuilder((s) => s.updateField);

  const choices = useMemo(
    () => normalizeChecklistChoices(field.choices),
    [field.choices]
  );

  const rows = useMemo(
    () => normalizeChecklistRows(field.checklistRows),
    [field.checklistRows]
  );

  const set = (patch: any) => updateField(field.id, patch);

  const addChoice = () => {
    if (choices.length >= 5) return;
    const next: ChecklistChoice = {
      id: `choice_${Math.random().toString(36).slice(2, 10)}`,
      label: `Choice ${choices.length + 1}`,
      value: `choice_${choices.length + 1}`,
    };
    set({ choices: [...choices, next] });
  };

  const updateChoice = (id: string, patch: Partial<ChecklistChoice>) => {
    set({
      choices: choices.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    });
  };

  const removeChoice = (id: string) => {
    set({
      choices: choices.filter((x) => x.id !== id),
    });
  };

  const addRow = () => {
    const next: ChecklistRow = {
      id: `row_${Math.random().toString(36).slice(2, 10)}`,
      text: `Checklist item ${rows.length + 1}`,
    };
    set({ checklistRows: [...rows, next] });
  };

  const updateRow = (id: string, text: string) => {
    set({
      checklistRows: rows.map((x) => (x.id === id ? { ...x, text } : x)),
    });
  };

  const removeRow = (id: string) => {
    set({
      checklistRows: rows.filter((x) => x.id !== id),
    });
  };

  return (
    <div className="space-y-4 text-[12px]">
      <div className="border p-3 bg-muted/20 space-y-3">
        <div className="text-[11px] text-muted-foreground">
          Checklist header / description
        </div>

        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            Title / Paragraph
          </label>
          <textarea
            className="border w-full px-2 py-2 bg-background min-h-[80px]"
            value={field.label ?? ""}
            onChange={(e) => set({ label: e.target.value })}
            placeholder="Enter checklist description"
          />
        </div>
      </div>

      <div className="border p-3 bg-muted/20 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] text-muted-foreground">Choice Columns</div>
            <div className="text-[11px] text-muted-foreground">
              Max 5 choices
            </div>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1 border px-2 py-1 bg-background disabled:opacity-50"
            onClick={addChoice}
            disabled={choices.length >= 5}
          >
            <Plus size={14} />
            Add Choice
          </button>
        </div>

        <div className="space-y-2">
          {choices.map((choice, idx) => (
            <div key={choice.id} className="border p-2 bg-background space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-[11px] text-muted-foreground">
                  Choice #{idx + 1}
                </div>

                <button
                  type="button"
                  className="p-1 text-red-500 hover:bg-red-50"
                  onClick={() => removeChoice(choice.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div>
                <label className="block text-[11px] text-muted-foreground mb-1">
                  Label
                </label>
                <input
                  className="border w-full px-2 py-2 bg-background"
                  value={choice.label}
                  onChange={(e) =>
                    updateChoice(choice.id, { label: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-[11px] text-muted-foreground mb-1">
                  Value
                </label>
                <input
                  className="border w-full px-2 py-2 bg-background"
                  value={choice.value}
                  onChange={(e) =>
                    updateChoice(choice.id, { value: e.target.value })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border p-3 bg-muted/20 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] text-muted-foreground">Checklist Rows</div>
            <div className="text-[11px] text-muted-foreground">
              One context line per row
            </div>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1 border px-2 py-1 bg-background"
            onClick={addRow}
          >
            <Plus size={14} />
            Add Row
          </button>
        </div>

        <div className="space-y-2">
          {rows.map((row, idx) => (
            <div key={row.id} className="border p-2 bg-background space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-[11px] text-muted-foreground">
                  Row #{idx + 1}
                </div>

                <button
                  type="button"
                  className="p-1 text-red-500 hover:bg-red-50"
                  onClick={() => removeRow(row.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <textarea
                className="border w-full px-2 py-2 bg-background min-h-[70px]"
                value={row.text}
                onChange={(e) => updateRow(row.id, e.target.value)}
                placeholder="Enter checklist context"
              />
            </div>
          ))}

          {!rows.length && (
            <div className="text-[11px] text-muted-foreground">
              No checklist rows.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}