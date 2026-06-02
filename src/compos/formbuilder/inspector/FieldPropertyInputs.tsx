// src\compos\formbuilder\inspector\FieldPropertyInputs.tsx

"use client";

import { useMemo } from "react";
import { useFormBuilder } from "../store/useFormBuilder";
import { Trash2, Plus } from "lucide-react";
import type { FieldSchema, FieldOption, FieldType } from "../types/form.types";
import { ChecklistEditor } from "../checklist";

const OPT_TYPES: FieldType[] = ["select", "multiselect", "combo", "radio"];
const INPUT_TYPES: FieldType[] = [
  "text",
  "email",
  "password",
  "number",
  "textarea",
  "select",
  "multiselect",
  "combo",
  "date",
  "daterange",
  "timepicker",
  "file",
  "file-view",
  "image",
  "avatar",
  "color",
  "signature",
];

export default function FieldPropertyInputs({
  field,
  tab,
}: {
  field: FieldSchema & any;
  tab: string;
}) {
  const updateField = useFormBuilder((s) => s.updateField);

  const type = field.type as FieldType;

  const options: FieldOption[] = useMemo(
    () => (Array.isArray(field.options) ? field.options : []),
    [field.options],
  );

  const set = (patch: any) => updateField(field.id, patch);

  if (tab === "General") {
    if (type === "checklist") {
      return <ChecklistEditor field={field} />;
    }

    return (
      <div className="space-y-3 text-[12px]">
        <div className="border px-2 py-2 bg-muted/30">
          <div className="text-[11px] text-muted-foreground">Type</div>
          <div className="font-medium">{String(type)}</div>
        </div>

        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            {type === "paragraph"
              ? "Text"
              : type === "header"
                ? "Heading"
                : type === "note"
                  ? "Note Text"
                  : "Label"}
          </label>
          <input
            className="border w-full px-2 py-2 bg-background"
            value={field.label ?? ""}
            onChange={(e) => set({ label: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            Key
          </label>
          <input
            className="border w-full px-2 py-2 bg-muted/20"
            value={field.key ?? ""}
            onChange={(e) => set({ key: e.target.value })}
          />
        </div>

        {!["header", "paragraph", "divider", "spacer", "note"].includes(
          type,
        ) && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!field.required}
              onChange={(e) => set({ required: e.target.checked })}
            />
            <span>Required</span>
          </label>
        )}

        {INPUT_TYPES.includes(type) &&
          ![
            "checkbox",
            "toggle",
            "radio",
            "color",
            "signature",
            "file",
            "file-view",
            "image",
            "avatar",
          ].includes(type) && (
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Placeholder
              </label>
              <input
                className="border w-full px-2 py-2 bg-background"
                value={field.placeholder ?? ""}
                onChange={(e) => set({ placeholder: e.target.value })}
              />
            </div>
          )}

        {type === "textarea" && (
          <div className="space-y-3 border rounded-md p-3 bg-muted/20">
            <div className="text-[11px] font-medium text-muted-foreground">
              Textarea Settings
            </div>

            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Rows
              </label>
              <input
                type="number"
                min={1}
                className="border w-full px-2 py-2 bg-background"
                value={field.rows ?? 3}
                onChange={(e) =>
                  set({
                    rows:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!field.autoGrow}
                onChange={(e) => set({ autoGrow: e.target.checked })}
              />
              <span>Auto Grow</span>
            </label>

            {!!field.autoGrow && (
              <div>
                <label className="block text-[11px] text-muted-foreground mb-1">
                  Min Rows
                </label>
                <input
                  type="number"
                  min={1}
                  className="border w-full px-2 py-2 bg-background"
                  value={field.minRows ?? 3}
                  onChange={(e) =>
                    set({
                      minRows:
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                />
              </div>
            )}
          </div>
        )}

        {[
          "text",
          "email",
          "password",
          "number",
          "textarea",
          "date",
          "daterange",
          "timepicker",
          "color",
        ].includes(type) && (
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Default Value
            </label>
            <input
              className="border w-full px-2 py-2 bg-background"
              value={field.defaultValue ?? ""}
              onChange={(e) => set({ defaultValue: e.target.value })}
            />
          </div>
        )}

        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            Helper (right)
          </label>
          <input
            className="border w-full px-2 py-2 bg-background"
            value={field.helperRight ?? ""}
            onChange={(e) => set({ helperRight: e.target.value })}
          />
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!field.help}
            onChange={(e) => set({ help: e.target.checked })}
          />
          <span>Help tooltip</span>
        </label>

        {!!field.help && (
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Help Text
            </label>
            <textarea
              className="border w-full px-2 py-2 bg-background min-h-[70px]"
              value={field.helpText ?? ""}
              onChange={(e) => set({ helpText: e.target.value })}
            />
          </div>
        )}
      </div>
    );
  }

  if (tab === "Options") {
    if (type === "checklist") {
      return (
        <div className="text-[12px] text-muted-foreground">
          Checklist options are managed in General tab.
        </div>
      );
    }

    if (type === "image") {
      return (
        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Max Images
            </label>
            <input
              type="number"
              min={1}
              max={20}
              className="border w-full px-2 py-2 bg-background"
              value={field.max ?? 1}
              onChange={(e) => {
                const n = Number(e.target.value || 1);
                set({ max: Math.max(1, Math.min(20, n)) });
              }}
            />
          </div>

          <div className="text-[11px] text-muted-foreground">
            Set how many images can be uploaded for this field.
          </div>
        </div>
      );
    }

    if (OPT_TYPES.includes(type)) {
      const addOpt = () => {
        const next: FieldOption = {
          label: `Option ${options.length + 1}`,
          value: `option_${options.length + 1}`,
        };
        set({ options: [...options, next] });
      };

      const updateOpt = (idx: number, patch: Partial<FieldOption>) => {
        const next = options.map((o, i) =>
          i === idx ? { ...o, ...patch } : o,
        );
        set({ options: next });
      };

      const removeOpt = (idx: number) => {
        const next = options.filter((_, i) => i !== idx);
        set({ options: next });
      };

      return (
        <div className="space-y-3 text-[12px]">
          <div className="flex items-center justify-between">
            <div className="text-[11px] text-muted-foreground">Options</div>
            <button
              type="button"
              className="inline-flex items-center gap-1 border px-2 py-1 bg-background"
              onClick={addOpt}
            >
              <Plus size={14} /> Add
            </button>
          </div>

          <div className="space-y-2">
            {options.map((opt, idx) => (
              <div key={idx} className="border p-2 bg-background space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] text-muted-foreground">
                    #{idx + 1}
                  </div>
                  <button
                    type="button"
                    className="p-1 text-red-500 hover:bg-red-50"
                    onClick={() => removeOpt(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    Label
                  </label>
                  <input
                    className="border w-full px-2 py-2 bg-background"
                    value={opt.label}
                    onChange={(e) => updateOpt(idx, { label: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    Value
                  </label>
                  <input
                    className="border w-full px-2 py-2 bg-background"
                    value={opt.value}
                    onChange={(e) => updateOpt(idx, { value: e.target.value })}
                  />
                </div>
              </div>
            ))}

            {!options.length && (
              <div className="text-[11px] text-muted-foreground">
                No options. Click “Add”.
              </div>
            )}
          </div>
        </div>
      );
    }

    if (type === "spacer") {
      return (
        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Height (px)
            </label>
            <input
              type="number"
              className="border w-full px-2 py-2 bg-background"
              value={field.height ?? 16}
              onChange={(e) => set({ height: Number(e.target.value || 0) })}
            />
          </div>
        </div>
      );
    }

    if (type === "note") {
      return (
        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Variant
            </label>
            <select
              className="border w-full px-2 py-2 bg-background"
              value={field.noteVariant ?? "info"}
              onChange={(e) => set({ noteVariant: e.target.value })}
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
              <option value="success">Success</option>
            </select>
          </div>
        </div>
      );
    }

    return (
      <div className="text-[12px] text-muted-foreground">
        No options for this field.
      </div>
    );
  }

  if (tab === "Validation") {
    if (type === "checklist") {
      return (
        <div className="text-[12px] text-muted-foreground">
          No extra validation for checklist right now.
        </div>
      );
    }

    if (type === "number") {
      return (
        <div className="space-y-3 text-[12px]">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Min
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.min ?? ""}
                onChange={(e) =>
                  set({
                    min:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Max
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.max ?? ""}
                onChange={(e) =>
                  set({
                    max:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Step
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.step ?? ""}
                onChange={(e) =>
                  set({
                    step:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
          </div>
        </div>
      );
    }

    if (["text", "email", "password", "textarea"].includes(type)) {
      return (
        <div className="space-y-3 text-[12px]">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Min Length
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.minLength ?? ""}
                onChange={(e) =>
                  set({
                    minLength:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                Max Length
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.maxLength ?? ""}
                onChange={(e) =>
                  set({
                    maxLength:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Pattern (regex)
            </label>
            <input
              className="border w-full px-2 py-2 bg-background"
              value={field.pattern ?? ""}
              onChange={(e) => set({ pattern: e.target.value })}
            />
          </div>
        </div>
      );
    }

    if (["date", "daterange"].includes(type)) {
      return (
        <div className="space-y-3 text-[12px]">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                From Year
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.fromYear ?? ""}
                onChange={(e) =>
                  set({
                    fromYear:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground mb-1">
                To Year
              </label>
              <input
                type="number"
                className="border w-full px-2 py-2 bg-background"
                value={field.toYear ?? ""}
                onChange={(e) =>
                  set({
                    toYear:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            </div>
          </div>
        </div>
      );
    }

    if (type === "timepicker") {
      return (
        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Minute Gap
            </label>
            <input
              type="number"
              className="border w-full px-2 py-2 bg-background"
              value={field.gap ?? 15}
              onChange={(e) => set({ gap: Number(e.target.value || 0) })}
            />
          </div>
        </div>
      );
    }

    if (type === "file") {
      return (
        <div className="space-y-3 text-[12px]">
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">
              Accept (mime / extensions)
            </label>
            <input
              className="border w-full px-2 py-2 bg-background"
              placeholder="e.g. application/pdf, .png, .jpg"
              value={field.accept ?? ""}
              onChange={(e) => set({ accept: e.target.value })}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="text-[12px] text-muted-foreground">
        No validation for this field.
      </div>
    );
  }

  if (tab === "Logic") {
    return (
      <div className="space-y-3 text-[12px]">
        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            Visible If (expression)
          </label>
          <input
            className="border w-full px-2 py-2 bg-background"
            placeholder='e.g. values["dept"] === "HR"'
            value={field.logic?.visibleIf ?? ""}
            onChange={(e) =>
              set({
                logic: { ...(field.logic ?? {}), visibleIf: e.target.value },
              })
            }
          />
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!field.logic?.readOnly}
            onChange={(e) =>
              set({
                logic: { ...(field.logic ?? {}), readOnly: e.target.checked },
              })
            }
          />
          <span>Read-only</span>
        </label>
      </div>
    );
  }

  if (tab === "Style") {
    return (
      <div className="space-y-3 text-[12px]">
        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            Class Name
          </label>
          <input
            className="border w-full px-2 py-2 bg-background"
            value={field.style?.className ?? ""}
            onChange={(e) =>
              set({
                style: { ...(field.style ?? {}), className: e.target.value },
              })
            }
          />
        </div>

        <div>
          <label className="block text-[11px] text-muted-foreground mb-1">
            Inline Style (JSON)
          </label>
          <textarea
            className="border w-full px-2 py-2 bg-background min-h-[90px]"
            placeholder='e.g. {"fontSize":"12px"}'
            value={field.style?.inlineJson ?? ""}
            onChange={(e) =>
              set({
                style: { ...(field.style ?? {}), inlineJson: e.target.value },
              })
            }
          />
        </div>
      </div>
    );
  }

  return null;
}
