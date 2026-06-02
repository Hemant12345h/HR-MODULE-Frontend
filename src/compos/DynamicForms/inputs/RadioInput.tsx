export default function RadioInput({ field, onChange }: any) {
  return (
    <div className="space-y-1 pt-1 flex flex-row gap-4">
      {field.options?.map((opt: any) => (
        <label key={opt.value} className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name={field.name}
            value={opt.value}
            checked={field.value === opt.value}
            disabled={field.readonly} // ✅ UI disabled
            onChange={
              field.readonly
                ? undefined            // ✅ block mutation
                : (e) => onChange(field.name, e.target.value)
            }
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}
