import SmartTimePicker from "@/compos/other/SmartTimePicker";

export default function TimePickerInput({ field, onChange }: any) {
  return (
    <SmartTimePicker
      value={(field.value as string) ?? ""}
      gap={field.gap ?? 15}
      placeholder={field.placeholder}
      disabled={field.readonly} // ✅ UI disabled
      onChange={
        field.readonly
          ? undefined              // ✅ block mutation
          : (v) => onChange(field.name, v)
      }
    />
  );
}
