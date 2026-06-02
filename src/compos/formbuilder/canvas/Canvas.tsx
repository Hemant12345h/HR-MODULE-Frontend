"use client";

import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useFormBuilder } from "../store/useFormBuilder";
import SortableBlock from "./SortableBlock";
import LayoutBlock from "./LayoutBlock";
import { Button } from "@/components/ui/button";

export default function Canvas() {
  const form = useFormBuilder((s) => s.form);
  const toggleAction = useFormBuilder((s) => s.toggleAction);

  const blockIds = form.layout.map((b) => b.id);
  const actions = form.actions ?? [];
  const enabledActions = actions.filter((a) => a.enabled);

  return (
    <SortableContext items={blockIds} strategy={verticalListSortingStrategy}>
      <div className="space-y-4 py-4">
        {form.layout.map((block) => (
          <SortableBlock id={block.id} key={block.id}>
            {(dragProps) => <LayoutBlock block={block} dragProps={dragProps} />}
          </SortableBlock>
        ))}

        {/* ✅ Actions row with toggles (builder only) */}
        {actions.length > 0 && (
          <div className="border bg-white px-3 py-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">Form Buttons</div>
              <div className="flex items-center gap-3 text-xs">
                {actions.map((a) => (
                  <label key={a.key} className="flex items-center gap-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={!!a.enabled}
                      onChange={(e) => toggleAction(a.key, e.target.checked)}
                    />
                    <span>{a.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* preview of enabled buttons */}
            <div className="flex items-center justify-end gap-2">
              {enabledActions.map((a) => {
                if (a.key === "cancel")
                  return (
                    <Button key={a.key} variant="outline"  className="h-[28px] bg-orange-500 text-white btn-pressed hover:bg-orange-800" type="button">
                      {a.label}
                    </Button>
                  );

                if (a.key === "delete")
                  return (
                    <Button key={a.key} variant="outline" className="h-[28px] bg-red-500 text-white btn-pressed hover:bg-red-800" type="button">
                      {a.label}
                    </Button>
                  );

                if (a.key === "saveDraft")
                  return (
                    <Button key={a.key} variant="outline" className="h-[28px] bg-blue-500 text-white btn-pressed hover:bg-blue-800" type="button">
                      {a.label}
                    </Button>
                  );

                return (
                  <Button key={a.key} variant="outline" className="h-[28px] bg-green-500 text-white btn-pressed hover:bg-green-800" type="button">
                    {a.label}
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SortableContext>
  );
}
