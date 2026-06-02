// src/views/org/superadmin/formbuilder/formbuilder.types.ts
export type TemplateRow = {
  form_uuid: string;
  module_key: string;
  form_key: string;
  title?: string | null;
  description?: string | null;
  layout_cols?: 6 | 8 | 12 | number | null;
  status_key?: string | null;
  version_no?: number | null;
  primary_table?: string | null;
  primary_entity?: string | null;
};

export type TemplateUpsert = {
  form_uuid: string;
  module_key: string;
  form_key: string;
  title?: string;
  description?: string;
  layout_cols: 6 | 8 | 12;
  status_key: string;
  version_no: number;
  primary_table?: string;
  primary_entity?: string;
};

export type FieldRow = {
  field_uuid: string;
  form_uuid?: string;

  name: string;
  label?: string | null;

  type_key: string;
  value_datatype: string;

  placeholder?: string | null;
  required?: boolean | null;
  readonly?: boolean | null;

  help?: boolean | null;
  help_text?: string | null;

  col?: number | null;
  height?: number | null;

  min?: number | null;
  max?: number | null;
  step?: number | null;

  accept?: string | null;
  gap?: number | null;

  from_year?: number | null;
  to_year?: number | null;

  helper_right?: string | null;

  header_level?: string | null;
  note_variant?: string | null;

  dropdown_key?: string | null;
  dropdown_status?: string | null;
  dropdown_mode?: string | null;

  sort_order?: number | null;

  target_table?: string | null;
  target_column?: string | null;
  target_path?: string | null;
  save_group?: string | null;

  options_json?: any[] | null;
  extra_props?: Record<string, any> | null;

  status_key?: string | null;
};

export type FieldUpsert = Required<
  Pick<FieldRow, "field_uuid" | "name" | "type_key" | "value_datatype" | "col" | "sort_order" | "status_key">
> &
  Omit<FieldRow, "form_uuid"> & {
    form_uuid: string;
  };

export type LookupItem = { key: string; label: string; is_active?: boolean; sort_order?: number };

export type LookupBundle = {
  record_statuses: LookupItem[];
  field_types: Array<LookupItem & { is_input?: boolean; is_select?: boolean }>;
  value_datatypes: LookupItem[];
  dropdown_statuses: LookupItem[];
  dropdown_modes: LookupItem[];
  header_levels: LookupItem[];
  note_variants: LookupItem[];
};
