export default function CheckboxInput({ field, onChange }: any) {
  return (
    <div className="flex items-center gap-2 pt-1">
      <input
        type="checkbox"
        checked={Boolean(field.value)}
        disabled={field.readonly} // ✅ UI disabled
        className="w-6 h-6"
        onChange={
          field.readonly
            ? undefined             // ✅ block mutation
            : (e) => onChange(field.name, e.target.checked)
        }
      />
      <span className="text-sm">{field.placeholder}</span>
    </div>
  );
}
