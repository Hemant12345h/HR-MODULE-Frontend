// src/compos/DynamicForms/inputs/AvatarInput.tsx
import SmartImagePicker, { type ImageValue } from "@/compos/other/SmartImagePicker";

type AvatarField = {
  name: string;
  value: ImageValue | null | undefined;
  readonly?: boolean;
};

type Props = {
  field: AvatarField;
  onChange: (name: string, value: ImageValue | null) => void;
  label?: string;
};

export default function AvatarInput({ field, onChange, label }: Props) {
  const disabled = !!field.readonly;

  return (
    <SmartImagePicker
      avatarMode
      label={label ?? "Avatar"}
      max={1}
      value={field.value ? [field.value] : []}
      disabled={disabled}
      onChange={
        disabled
          ? undefined
          : (v) => onChange(field.name, (v?.[0] ?? null) as ImageValue | null)
      }
    />
  );
}