// src/compos/DynamicForms/inputs/TextInput.tsx

import { Input } from "@/components/ui/input";

export default function TextInput({ field, onChange }: any) {
  return (
    <Input
      type={field.type}
      value={(field.value as any) ?? ""}
      placeholder={field.placeholder}
      min={field.min}
      max={field.max}
      step={field.step}
      disabled={field.readonly}
      className="border-0 px-1 h-7 placeholder:text-gray-400 placeholder:text-xs bg-transparent focus-visible:ring-0"
      onKeyDown={field.readonly ? undefined : field.onKeyDown}
      onChange={
        field.readonly
          ? undefined
          : (e) => onChange(field.name, e.target.value)
      }
    />
  );
}