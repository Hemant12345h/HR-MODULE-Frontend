import { Switch } from "@/components/ui/switch";

export default function ToggleInput({ field, onChange }: any) {
  return (
    <Switch
      checked={Boolean(field.value)}
      disabled={field.readonly} // ✅ UI disabled
      onCheckedChange={
        field.readonly
          ? undefined             // ✅ block mutation
          : (v) => onChange(field.name, v)
      }
    />
  );
}
