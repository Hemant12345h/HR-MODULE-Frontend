// src\compos\DynamicForms\inputs\SelectInput.tsx

import SmartSelect from "@/compos/other/SmartSelect";

export default function SelectInput({ field, onChange }: any) {
  const isMulti = field.type === "multiselect";

  return (
    <SmartSelect
      type={isMulti ? "multi" : "single"}
      value={field.value ?? (isMulti ? [] : "")}
      options={field.options ?? []}
      placeholder={field._dropdownLoading ? "Loading..." : field.placeholder}
      disabled={field.readonly || field._dropdownLoading}
      onChange={field.readonly ? undefined : (v) => onChange(field.name, v)}
    />
  );
}

