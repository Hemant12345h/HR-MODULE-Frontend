// erp-frontend\src\compos\DynamicForms\inputs\LabelInput.tsx

"use client";

function asText(v: any) {
  if (v == null) return "";
  return String(v);
}

export default function LabelInput({ field }: any) {
  return (
    <span
      className="block h-7 px-0 text-sm leading-7 text-foreground select-text"
      title={asText(field.value)}
    >
      {asText(field.value) || field.placeholder || "-"}
    </span>
  );
}
