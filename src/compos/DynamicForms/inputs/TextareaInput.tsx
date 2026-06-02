// erp-frontend/src/compos/DynamicForms/inputs/TextareaInput.tsx

import { Textarea } from "@/components/ui/textarea";

export default function TextareaInput({ field, onChange }: any) {
  const autoGrow = !!field?.autoGrow;
  const minRows = Number(field?.minRows || 3);

  return (
    <Textarea
      value={(field.value as string) ?? ""}
      placeholder={field.placeholder}
      disabled={field.readonly}
      rows={autoGrow ? minRows : field?.rows}
      className="min-h-0 h-auto border-0 px-1 py-1 bg-transparent focus-visible:ring-0 overflow-hidden resize-none"
      onChange={
        field.readonly
          ? undefined
          : (e) => {
              if (autoGrow) {
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }
              onChange(field.name, e.target.value);
            }
      }
      ref={(el) => {
        if (!el || !autoGrow) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
      }}
    />
  );
}