// src\compos\formbuilder\toolbox\FieldToolbox.tsx

"use client";

import { useMemo } from "react";
import { useDraggable } from "@dnd-kit/core";
import { toolboxItems } from "./toolboxItems";
import { useFormBuilder } from "../store/useFormBuilder";
import SmartAccordion, {
  type SmartAccordionItem,
} from "@/compos/other/SmartAccordion";
import { cn } from "@/lib/utils";

function DraggableToolItem({ type, label }: { type: string; label: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: "toolbox-" + type,
    data: {
      from: "toolbox",
      type,
      fieldType: type,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn(
        "flex items-center gap-2 border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-sm",
        "cursor-grab px-2 py-2 text-[12px] select-none",
        isDragging ? "opacity-50" : "opacity-100"
      )}
      title={label}
    >
      <span className="text-[hsl(var(--muted-foreground))] leading-none">
        ⠿
      </span>
      <span className="truncate text-[hsl(var(--foreground))]">{label}</span>
    </div>
  );
}

const TOOLBOX_GROUPS: { id: string; title: string; types: string[] }[] = [
  {
    id: "basic",
    title: "Basic Inputs",
    types: ["text", "email", "password", "number", "textarea"],
  },
  {
    id: "datetime",
    title: "Date / Time",
    types: ["date", "daterange", "timepicker"],
  },
  {
    id: "choices",
    title: "Choices",
    types: ["checkbox", "toggle", "radio", "select", "multiselect", "combo"],
  },
  {
    id: "media",
    title: "File / Media",
    types: ["file", "file-view", "image", "avatar", "color", "signature"],
  },
  {
    id: "structure",
    title: "Structure",
    types: ["header", "paragraph", "divider", "spacer", "note"],
  },
  {
    id: "extras",
    title: "Extras",
    types: ["checklist"],
  },
];

export default function FieldToolbox() {
  const addBlock = useFormBuilder((s) => s.addBlock);

  const groupedAccordionItems: SmartAccordionItem[] = useMemo(() => {
    const byType = new Map(toolboxItems.map((x) => [x.type, x]));

    return TOOLBOX_GROUPS.map((g) => {
      const list = g.types.map((t) => byType.get(t)).filter(Boolean) as Array<{
        type: string;
        label: string;
      }>;

      return {
        id: g.id,
        header: (
          <div className="flex items-center justify-between gap-2">
            <div className="text-[12px] font-medium">{g.title}</div>
            <div className="text-[11px] text-[hsl(var(--muted-foreground))]">
              {list.length}
            </div>
          </div>
        ),
        content: (
          <div className="grid grid-cols-2 gap-2">
            {list.map((item) => (
              <DraggableToolItem
                key={item.type}
                type={item.type}
                label={item.label}
              />
            ))}
          </div>
        ),
      };
    }).filter((x) => {
      const group = TOOLBOX_GROUPS.find((g) => g.id === x.id);
      return group?.types.some((t) => byType.has(t));
    });
  }, []);

  return (
    <div>
      <h3 className="text-sm font-semibold mb-1">
        Fields
        <p className="text-[11px] text-[hsl(var(--muted-foreground))]">
          Drag into layout blocks
        </p>
      </h3>

      <button
        type="button"
        onClick={addBlock}
        className={cn(
          "w-full border border-[hsl(var(--border))] shadow-sm px-2 py-2 text-[12px] font-medium mb-2",
          "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
        )}
      >
        + Add Layout Section
      </button>

      <SmartAccordion
        items={groupedAccordionItems}
        mode="multiple"
        defaultOpenIds={["basic", "extras"]}
        className="shadow-sm"
        headerClassName="text-[12px]"
        contentClassName="pt-2"
      />
    </div>
  );
}