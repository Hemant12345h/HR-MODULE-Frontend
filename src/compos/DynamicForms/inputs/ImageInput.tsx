import SmartImagePicker from "@/compos/other/SmartImagePicker";

export default function ImageInput({ field, onChange }: any) {
  const max = field.max ?? 1;

  const valueArr = Array.isArray(field.value)
    ? field.value
    : field.value
      ? [field.value]
      : [];

  const handleChange = (images: (string | File)[]) => {
    if (max === 1) onChange(field.name, images?.[0] ?? "");
    else onChange(field.name, images ?? []);
  };

  return (
    <SmartImagePicker
      label={field.label}
      max={max}
      value={max === 1 ? (valueArr[0] ?? "") : valueArr}
      disabled={field.readonly}
      onChange={field.readonly ? undefined : handleChange}
    />
  );
}
