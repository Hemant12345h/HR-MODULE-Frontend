import { Input } from "@/components/ui/input";

export default function FileInput({ field, onChange }: any) {
  return (
    <Input
      type="file"
      accept={field.accept}
      disabled={field.readonly} // ✅ UI disabled
      className="border-0 px-1 bg-transparent focus-visible:ring-0"
      onChange={
        field.readonly
          ? undefined              // ✅ block mutation
          : (e) =>
              onChange(field.name, e.target.files?.[0] ?? null)
      }
    />
  );
}
