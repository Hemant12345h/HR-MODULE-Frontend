// erp-frontend/src/compos/DynamicForms/inputs/types.ts

export type ViewFileValue = {
  file: File;
  url: string;
};

export type DateRangeValue = {
  from: string;
  to: string;
};

export type UploadedEntryFileRef = {
  file_uuid: string;
  file_name: string;
  file_kind: "file" | "image";
  storage_key: string;
  mime_type?: string | null;
  file_size?: number | null;
  field_key?: string | null;
};

export type LatLongValue = {
  text: string;
  dir: string;
  value: string;
};

export type FieldValue =
  | string
  | number
  | boolean
  | string[]
  | File
  | ViewFileValue
  | DateRangeValue
  | UploadedEntryFileRef
  | LatLongValue
  | (string | File | UploadedEntryFileRef)[]
  | null;

export type Option = {
  label: string;
  value: string;
};

export type HeaderLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type DropdownStatus = "active" | "inactive" | "all";
export type LatLongMode = "latitude" | "longitude";

export type DynamicField = {
  name: string;
  label?: string;

  type:
    | "text"
    | "email"
    | "password"
    | "number"
    | "textarea"
    | "date"
    | "daterange"
    | "time"
    | "timepicker"
    | "checkbox"
    | "toggle"
    | "radio"
    | "select"
    | "multiselect"
    | "combo"
    | "file"
    | "file-view"
    | "image"
    | "avatar"
    | "color"
    | "signature"
    | "tags"
    | "header"
    | "paragraph"
    | "divider"
    | "note"
    | "label"
    | "spacer"
    | "latlong";

  value?: FieldValue;
  placeholder?: string;
  options?: Option[];

  min?: number;
  max?: number;
  step?: number;
  accept?: string;
  gap?: number;

  fromYear?: number;
  toYear?: number;

  readonly?: boolean;
  required?: boolean;

  help?: boolean;
  helpText?: string;

  col?: number;
  height?: number;
  noteVariant?: "info" | "warning" | "error";
  helperRight?: string;

  headerLevel?: HeaderLevel;

  dropdownKey?: string;
  dropdownStatus?: DropdownStatus;
  dropdownLabelMode?: "label" | "codeLabel";
  _dropdownLoading?: boolean;

  latLongMode?: LatLongMode;
  direction?: string;

  onKeyDown?: (e: any) => void;
};