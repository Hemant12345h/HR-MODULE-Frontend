import SmartDatePicker from "@/compos/other/SmartDatePicker";

export default function DateRangeInput({ field, onChange }: any) {
  return (
    <SmartDatePicker
      mode="range"
      value={field.value ?? { from: "", to: "" }}
      disabled={field.readonly} // ✅ readonly enforced
      onChange={
        field.readonly
          ? undefined              // ✅ prevent mutation
          : (v) => onChange(field.name, v)
      }
    />
  );
}
