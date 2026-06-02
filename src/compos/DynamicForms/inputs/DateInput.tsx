import SmartDatePicker from "@/compos/other/SmartDatePicker";

export default function DateInput({ field, onChange }: any) {
  return (
    <SmartDatePicker
      value={(field.value as string) ?? ""}
      fromYear={field.fromYear}
      toYear={field.toYear}
      placeholder={field.placeholder}
      disabled={field.readonly} 
      onChange={
        field.readonly
          ? undefined   
          : (v) => onChange(field.name, v)
      }
    />
  );
}
