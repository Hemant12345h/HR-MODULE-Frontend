"use client";

import SmartTags from "@/compos/other/SmartTags";

export default function TagsInput({ field, onChange }: any) {
  return (
    <SmartTags
      value={Array.isArray(field.value) ? field.value : []}
      options={field.options ?? []}
      placeholder={field.placeholder}
      disabled={!!field.readonly}
      max={typeof field.max === "number" ? field.max : undefined}
      onChange={
        field.readonly ? undefined : (tags) => onChange?.(field.name, tags)
      }
    />
  );
}
