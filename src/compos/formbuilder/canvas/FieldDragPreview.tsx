"use client";

import { FieldSchema } from "../types/form.types";

export default function FieldDragPreview({ field }: { field: FieldSchema }) {
  return (
    <div className="p-3 bg-white border rounded-md shadow-lg text-sm pointer-events-none">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-medium">{field.label}</div>
          <div className="text-xs text-gray-500">{field.type}</div>
        </div>
        <div className="text-gray-300 leading-none">⠿</div>
      </div>
    </div>
  );
}
