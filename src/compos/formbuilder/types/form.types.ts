export type FieldType =
  // ===== BASIC INPUTS =====
  | "text"
  | "email"
  | "password"
  | "number"
  | "textarea"
  // ===== CHOICES =====
  | "select"
  | "multiselect"
  | "combo"
  | "checkbox"
  | "toggle"
  | "radio"
  // ===== DATE/TIME =====
  | "date"
  | "daterange"
  | "timepicker"
  // ===== FILE/MEDIA =====
  | "file"
  | "file-view"
  | "image"
  | "avatar"
  | "color"
  | "signature"
  // ===== STRUCTURE =====
  | "header"
  | "paragraph"
  | "divider"
  | "spacer"
  | "note"
  // ===== EXTRAS =====
  | "checklist";

export interface FieldOption {
  label: string;
  value: string;
}

export interface FieldSchema {
  id: string;
  type: FieldType;
  key: string;
  label: string;
  required: boolean;

  placeholder?: string;
  defaultValue?: string;

  height?: number; // spacer
  noteVariant?: "info" | "warning" | "error" | "success";

  options?: FieldOption[];

  validation?: any;
  logic?: any;
  style?: any;

  sortOrder: number;

  // loose extras
  [key: string]: any;
}

export interface LayoutBlockSchema {
  id: string;
  grid: 1 | 2 | 3 | 4;
  sortOrder: number;
  fields: FieldSchema[];
}

/* ✅ FORM ACTIONS (fixed set) */
export type FormActionKey = "cancel" | "delete" | "saveDraft" | "save";

export interface FormActionSchema {
  key: FormActionKey;
  label: "Cancel" | "Delete" | "Save Draft" | "Save";
  enabled: boolean;
}

export interface FormSchema {
  id: string;
  name: string;
  layout: LayoutBlockSchema[];
  actions: FormActionSchema[];
}