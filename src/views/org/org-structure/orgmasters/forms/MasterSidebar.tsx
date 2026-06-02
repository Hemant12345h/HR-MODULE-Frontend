"use client";

import React, { useMemo } from "react";
import { Folder, List } from "lucide-react";
import type { OrgMasterDef, OrgMasterGroup } from "../orgmaster.data";
import SmartTree, { type TreeNode } from "@/compos/other/SmartTree";

export default function MasterSidebar({
  groups,
  masters,
  activeKey,
  onPick,
}: {
  groups: OrgMasterGroup[];
  masters: OrgMasterDef[];
  activeKey: string;
  onPick: (key: string) => void;
}) {
  const data: TreeNode[] = useMemo(() => {
    const byGroup = new Map<string, OrgMasterDef[]>();
    for (const m of masters) {
      const arr = byGroup.get(m.groupId) || [];
      arr.push(m);
      byGroup.set(m.groupId, arr);
    }
    for (const [k, arr] of byGroup.entries()) arr.sort((a, b) => a.seq - b.seq);

    return (groups || [])
      .slice()
      .sort((a, b) => a.seq - b.seq)
      .map((g) => ({
        id: g.id,
        label: g.label,
        icon: <Folder className="h-4 w-4" />,
        nodeType: "group",
        children: (byGroup.get(g.id) || []).map((m) => ({
          id: m.key,
          label: m.label,
          icon: <List className="h-4 w-4" />,
          nodeType: "master",
          breadcrumbLabel: m.label,
        })),
      }));
  }, [groups, masters]);

  return (
    <div className="h-full flex flex-col py-2 ">
      <div className="flex-1 min-h-0 bg-[hsl(var(--background))]">
        <SmartTree
          data={data}
          selectedId={activeKey}
          selectParents={false}
          showSearch
          searchPlaceholder="Search masters..."
          onSelect={(n) => {
            if (n.nodeType !== "master") return;
            onPick(n.id);
          }}
        />
      </div>
    </div>
  );
}
