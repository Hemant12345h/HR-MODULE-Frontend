// src\compos\AddRowTablePro\types.ts
import type { DynamicField, FieldValue } from "@/compos/DynamicForms/inputs/types";

export type AddRowValue = FieldValue;

export type AddRowRecord = {
  _id: string;
  [key: string]: AddRowValue;
};

export type AddRowColumn = {
  key: string; // e.g. "date", "title", "remarks"
  label: string; // column header label
  type: DynamicField["type"]; // "text" | "textarea" | "date" | "select" | "number" ...
  required?: boolean;

  placeholder?: string;
  options?: { label: string; value: any }[]; // for select/multiselect/combo/radio
  help?: boolean;
  helpText?: string;

  // grid sizing: use CSS grid template per column
  grid?: string; // e.g. "70px", "160px", "minmax(220px,1fr)"
  cellClassName?: string;
  fieldOverrides?: Partial<DynamicField>; // pass-through for your input renderer
};

export type AddRowValidateFn = (row: AddRowRecord) => Partial<Record<string, string>>;

export type AddRowTableProProps = {
  title?: string;
  subtitle?: string;

  columns: AddRowColumn[];
  rows: AddRowRecord[];
  onChange: (rows: AddRowRecord[]) => void;

  createEmptyRow: () => Omit<AddRowRecord, "_id">;

  showSno?: boolean;
  readonly?: boolean;

  allowDuplicate?: boolean;
  allowDelete?: boolean;

  maxRows?: number;

  validateRow?: AddRowValidateFn;

  // advanced layout override
  gridTemplate?: string; // full template if you want to control completely
  footerRight?: React.ReactNode;
};
