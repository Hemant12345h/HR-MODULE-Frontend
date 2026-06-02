"use client";

import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";

import SmartDrawer from "@/compos/other/SmartDrawer";
import FlowChart from "../../../../compos/other/flowchart";

import type { OrgNode } from "../../../../compos/other/flowchart";
import { dummyOrg } from "./org";

export default function FlowChartPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeNode, setActiveNode] = useState<OrgNode | null>(null);

  const data = useMemo(() => dummyOrg, []);

  const nodeClick = (node: OrgNode) => {
    setActiveNode(node);
    setDrawerOpen(true);
  };

  return (
    <div className="w-full h-full overflow-hidden bg-[hsl(var(--background))] flex flex-col rounded-none">
      <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">Governance • Flow Chart</div>
          <div className="text-[11px] text-muted-foreground truncate">
            Org tree with zoom, search, export
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-2">
        <FlowChart
          data={data}
          onNodeClick={(node) => nodeClick(node)}
          contextMenu={{
            enabled: true,
            items: (node) => [
              {
                key: "view",
                label: "View details",
                onSelect: () => toast.info(`View: ${node.name}`),
              },
              {
                key: "edit",
                label: "Edit",
                onSelect: () => toast.success(`Edit: ${node.name}`),
              },
              {
                key: "delete",
                label: "Delete",
                danger: true,
                onSelect: () => toast.error(`Delete: ${node.name}`),
              },
            ],
          }}
        />
      </div>

      <SmartDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={activeNode ? activeNode.name : "Details"}
        subtitle={activeNode ? activeNode.title : ""}
        side="right"
        width={520}
      >
        <div className="p-3 text-xs">
          {activeNode ? (
            <div className="space-y-2">
              <div>
                <div className="text-[11px] text-muted-foreground">Name</div>
                <div className="text-sm font-semibold">{activeNode.name}</div>
              </div>

              <div>
                <div className="text-[11px] text-muted-foreground">Title</div>
                <div className="text-sm">{activeNode.title}</div>
              </div>

              {activeNode.dept ? (
                <div>
                  <div className="text-[11px] text-muted-foreground">Department</div>
                  <div className="text-sm">{activeNode.dept}</div>
                </div>
              ) : null}

              {activeNode.location ? (
                <div>
                  <div className="text-[11px] text-muted-foreground">Location</div>
                  <div className="text-sm">{activeNode.location}</div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="text-muted-foreground">No node selected.</div>
          )}
        </div>
      </SmartDrawer>
    </div>
  );
}
