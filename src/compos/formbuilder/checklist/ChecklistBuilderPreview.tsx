"use client";

import type { FieldSchema } from "../types/form.types";
import {
  normalizeChecklistChoices,
  normalizeChecklistRows,
} from "./checklist.utils";

export default function ChecklistBuilderPreview({
  field,
}: {
  field: FieldSchema & any;
}) {
  const title = String(field.label ?? "").trim() || "Checklist";
  const choices = normalizeChecklistChoices(field.choices);
  const rows = normalizeChecklistRows(field.checklistRows);

  return (
    <div className="border bg-white shadow-sm">
      <div className="px-3 py-2 border-b bg-slate-50">
        <div className="text-sm font-medium truncate">{title}</div>
        <div className="text-[11px] text-muted-foreground">
          Checklist • {rows.length} rows • {choices.length} choices
        </div>
      </div>

      <div className="p-2 overflow-x-auto">
        <table className="w-full border-collapse text-[12px] min-w-[520px]">
          <thead>
            <tr className="bg-slate-50">
              <th className="border px-2 py-2 text-left w-[60px]">S.No</th>
              <th className="border px-2 py-2 text-left min-w-[220px]">Context</th>
              {choices.map((choice) => (
                <th key={choice.id} className="border px-2 py-2 text-center min-w-[80px]">
                  {choice.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.id}>
                <td className="border px-2 py-2">{idx + 1}</td>
                <td className="border px-2 py-2">{row.text}</td>
                {choices.map((choice, cidx) => (
                  <td key={choice.id} className="border px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={idx === 0 && cidx === 0}
                      readOnly
                      className="pointer-events-none"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}