"use client";

import type { FieldValue } from "@/compos/DynamicForms/inputs/types";
import type { FieldSchema } from "../types/form.types";
import type { ChecklistValue } from "./checklist.types";
import {
  normalizeChecklistChoices,
  normalizeChecklistRows,
} from "./checklist.utils";

export default function ChecklistRuntime({
  field,
  onChange,
}: {
  field: FieldSchema & any;
  onChange?: (name: string, value: FieldValue) => void;
}) {
  const title = String(field.label ?? "").trim();
  const choices = normalizeChecklistChoices(field.choices);
  const rows = normalizeChecklistRows(field.checklistRows);

  const value: ChecklistValue =
    field?.value && typeof field.value === "object" && !Array.isArray(field.value)
      ? field.value
      : {};

  const setRowChoice = (rowId: string, choiceValue: string) => {
    const next: ChecklistValue = {
      ...value,
      [rowId]: choiceValue,
    };
    onChange?.(field.name, next as any);
  };

  return (
    <div className="space-y-3">
      {!!title && (
        <div className="text-sm text-foreground whitespace-pre-wrap">
          {title}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs min-w-[560px]">
          <thead>
            <tr className="bg-muted/30">
              <th className="border px-2 py-2 text-left w-[70px]">S.No</th>
              <th className="border px-2 py-2 text-left min-w-[240px]">Context</th>
              {choices.map((choice) => (
                <th
                  key={choice.id}
                  className="border px-2 py-2 text-center min-w-[90px]"
                >
                  {choice.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, idx) => {
              const selected = value[row.id] ?? null;

              return (
                <tr key={row.id}>
                  <td className="border px-2 py-2 align-top">{idx + 1}</td>

                  <td className="border px-2 py-2 align-top whitespace-pre-wrap">
                    {row.text}
                  </td>

                  {choices.map((choice) => {
                    const checked = selected === choice.value;

                    return (
                      <td
                        key={choice.id}
                        className={[
                          "border px-2 py-2 text-center align-middle cursor-pointer transition-colors",
                          checked ? "bg-green-100 hover:bg-green-200" : "hover:bg-muted/40",
                        ].join(" ")}
                        onClick={() => setRowChoice(row.id, choice.value)}
                      >
                        <label className="flex items-center justify-center w-full h-full cursor-pointer">
                          <input
                            type="radio"
                            name={`${field.name}_${row.id}`}
                            checked={checked}
                            className="h-4 w-4"
                            onChange={() => setRowChoice(row.id, choice.value)}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </label>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}