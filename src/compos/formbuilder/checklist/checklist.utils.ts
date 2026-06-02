"use client";

import type { ChecklistChoice, ChecklistRow } from "./checklist.types";

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function slugify(input: string) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function buildDefaultChecklistChoices(): ChecklistChoice[] {
  return [
    { id: makeId("choice"), label: "Yes", value: "yes" },
    { id: makeId("choice"), label: "No", value: "no" },
    { id: makeId("choice"), label: "NA", value: "na" },
  ];
}

export function buildDefaultChecklistRows(): ChecklistRow[] {
  return [
    { id: makeId("row"), text: "Checklist item 1" },
    { id: makeId("row"), text: "Checklist item 2" },
    { id: makeId("row"), text: "Checklist item 3" },
  ];
}

export function normalizeChecklistChoices(input: any): ChecklistChoice[] {
  const arr = Array.isArray(input) ? input : [];
  const cleaned = arr
    .map((x: any, idx: number) => {
      const label = String(x?.label ?? "").trim();
      const valueRaw = String(x?.value ?? "").trim();
      return {
        id: String(x?.id || makeId("choice")),
        label: label || `Choice ${idx + 1}`,
        value: valueRaw || slugify(label || `choice_${idx + 1}`) || `choice_${idx + 1}`,
      };
    })
    .filter((x) => !!x.label)
    .slice(0, 5);

  return cleaned.length ? cleaned : buildDefaultChecklistChoices();
}

export function normalizeChecklistRows(input: any): ChecklistRow[] {
  const arr = Array.isArray(input) ? input : [];
  const cleaned = arr
    .map((x: any, idx: number) => ({
      id: String(x?.id || makeId("row")),
      text: String(x?.text ?? "").trim() || `Checklist item ${idx + 1}`,
    }))
    .filter((x) => !!x.text);

  return cleaned.length ? cleaned : buildDefaultChecklistRows();
}

export function buildChecklistDefaults() {
  return {
    choices: buildDefaultChecklistChoices(),
    checklistRows: buildDefaultChecklistRows(),
  };
}