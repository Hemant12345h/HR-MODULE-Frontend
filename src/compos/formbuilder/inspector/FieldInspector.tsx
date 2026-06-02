// erp-frontend\src\compos\formbuilder\inspector\FieldInspector.tsx

"use client";

import { useFormBuilder } from "../store/useFormBuilder";
import InspectorTabs from "./InspectorTabs";
import FieldPropertyInputs from "./FieldPropertyInputs";

export function FieldInspector() {
  const { form, selectedFieldId } = useFormBuilder();

  if (!selectedFieldId) {
    return (
      <div className="text-gray-500 text-center mt-10">
        Select a field to edit properties
      </div>
    );
  }

  let field: any = null;
  form.layout.forEach((block) => {
    block.fields.forEach((f) => {
      if (f.id === selectedFieldId) field = f;
    });
  });

  if (!field) return null;

  const tabs =
    field.type === "checklist"
      ? ["General", "Options", "Validation", "Logic", "Style"]
      : ["General", "Options", "Validation", "Logic", "Style"];

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg border-b pb-2">Field Settings</h2>

      <InspectorTabs tabs={tabs}>
        <FieldPropertyInputs field={field} tab="General" />
        <FieldPropertyInputs field={field} tab="Options" />
        <FieldPropertyInputs field={field} tab="Validation" />
        <FieldPropertyInputs field={field} tab="Logic" />
        <FieldPropertyInputs field={field} tab="Style" />
      </InspectorTabs>
    </div>
  );
}