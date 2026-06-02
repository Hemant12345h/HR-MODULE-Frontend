import { Input } from "@/components/ui/input";

export default function ColorInput({ field, onChange }: any) {
  return (
    <Input
      type="color"
      value={(field.value as string) ?? "#000000"}
      disabled={field.readonly} // ✅ UI disabled
      className="border-0 px-0 h-7 bg-transparent"
      onChange={
        field.readonly
          ? undefined              // ✅ prevent mutation
          : (e) => onChange(field.name, e.target.value)
      }
    />
  );
}
