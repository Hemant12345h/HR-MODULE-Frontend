export type ChecklistChoice = {
  id: string;
  label: string;
  value: string;
};

export type ChecklistRow = {
  id: string;
  text: string;
};

export type ChecklistFieldExtra = {
  choices?: ChecklistChoice[];
  checklistRows?: ChecklistRow[];
};

export type ChecklistValue = Record<string, string | null>;