import SmartSelect from "@/compos/other/SmartSelect";

export default function ComboSelectInput({ field, onChange }: any) {
  return (
    <SmartSelect
      type="combo"
      value={(field.value as string) ?? ""}
      options={field.options ?? []}
      placeholder={field.placeholder}
      disabled={field.readonly} // ✅ UI disabled
      onChange={
        field.readonly
          ? undefined             // ✅ block mutation
          : (v) => onChange(field.name, v)
      }
      onAdd={
        field.readonly
          ? undefined             // ✅ block add in readonly
          : (label: string) => {
              const value = label.toLowerCase().replace(/\s+/g, "-");
              field.options?.push({ label, value });
              onChange(field.name, value);
            }
      }
    />
  );
}
