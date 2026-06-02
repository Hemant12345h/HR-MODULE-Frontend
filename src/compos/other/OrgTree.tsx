import type React from "react";
import {
  useState,
  useRef,
  useEffect,
  Dispatch,
  SetStateAction,
} from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";

// TYPES
export interface OrgNode {
  id: string | number;
  name: string;
  position: string;
  avatar?: string | null;
  children?: OrgNode[];
}

interface TreeNodeProps {
  node: OrgNode;
  update: Dispatch<SetStateAction<OrgNode>>;
  isRoot?: boolean;
}

// MAIN WRAPPER WITH ZOOM + PAN
export default function OrgChart({ data }: { data: OrgNode }) {
  const [tree, setTree] = useState<OrgNode>(data);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    let newScale = scale - e.deltaY * 0.001;
    newScale = Math.min(Math.max(newScale, 0.4), 2.5);
    setScale(newScale);
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;

    setPos((p) => ({ x: p.x + dx, y: p.y + dy }));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const stopDrag = () => {
    isDragging.current = false;
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-[90vh] overflow-hidden bg-gray-50 relative"
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={stopDrag}
      onMouseLeave={stopDrag}
    >
      <div
        className="absolute left-1/2"
        style={{
          transform: `translate(calc(${pos.x}px - 50%), ${pos.y}px) scale(${scale})`,
          transformOrigin: "top center",
        }}
      >
        <TreeNode node={tree} update={setTree} isRoot />
      </div>
    </div>
  );
}

// RECURSIVE NODE COMPONENT
function TreeNode({ node, update, isRoot = false }: TreeNodeProps) {
  const [open, setOpen] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const childRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [lineStyle, setLineStyle] = useState({ width: 0, left: 0 });

  // OBSERVE DOM CHANGES AND RECOMPUTE LINE
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const compute = () => {
      if (!open || !node.children || node.children.length < 2) {
        setLineStyle({ width: 0, left: 0 });
        return;
      }

      const rects = childRefs.current.map((child) =>
        child?.getBoundingClientRect()
      );
      if (rects.includes(undefined)) return;

      const parentRect = el.getBoundingClientRect();
      const centers = rects.map((r) => r!.left + r!.width / 2);

      const start = centers[0];
      const end = centers[centers.length - 1];

      setLineStyle({
        width: end - start,
        left: start - parentRect.left,
      });
    };

    const observer = new MutationObserver(() => {
      requestAnimationFrame(compute);
    });

    observer.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
    });

    // initial run
    requestAnimationFrame(compute);

    return () => observer.disconnect();
  }, [open, node.children?.length]);

  // ---- ADD CHILD ----
  const addNode = () => {
    const name = prompt("Enter name");
    if (!name) return;

    const newChild: OrgNode = {
      id: Date.now(),
      name,
      position: "New Role",
      avatar: null,
      children: [],
    };

    const updateTree = (curr: OrgNode): OrgNode => {
      if (curr.id === node.id) {
        return {
          ...curr,
          children: curr.children ? [...curr.children, newChild] : [newChild],
        };
      }

      return {
        ...curr,
        children: curr.children?.map(updateTree),
      };
    };

    update((prev) => updateTree(prev));
  };

  // ---- REMOVE NODE ----
  const removeNode = () => {
    if (!confirm("Remove this node?")) return;

    const removeRecursive = (
      curr: OrgNode,
      target: string | number
    ): OrgNode | null => {
      if (curr.id === target) return null;

      if (curr.children) {
        const filtered = curr.children
          .map((c) => removeRecursive(c, target))
          .filter((x): x is OrgNode => x !== null);

        return { ...curr, children: filtered };
      }

      return curr;
    };

    update((prev) => removeRecursive(prev, node.id) || prev);
  };

  return (
    <div className={`flex flex-col items-center ${isRoot ? "w-full" : ""}`}>
      {/* CARD */}
      <Card className="w-52 bg-white shadow-lg border hover:shadow-xl transition relative">
        <CardContent
          className="p-3 flex flex-col items-center cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          <Avatar className="mb-2 h-12 w-12">
            {node.avatar ? (
              <img src={node.avatar} />
            ) : (
              <AvatarFallback>{node.name.charAt(0)}</AvatarFallback>
            )}
          </Avatar>

          <p className="font-bold text-center">{node.name}</p>
          <p className="text-xs text-gray-500 text-center">{node.position}</p>

          <div className="mt-2 flex items-center space-x-3">
            <Plus
              className="w-4 h-4 text-green-600 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                addNode();
              }}
            />

            {node.id !== 1 && (
              <Trash2
                className="w-4 h-4 text-red-500 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  removeNode();
                }}
              />
            )}

            {node.children &&
              (open ? (
                <ChevronDown className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              ))}
          </div>
        </CardContent>
      </Card>

      {/* DOWNWARD LINE */}
      {open && node.children && node.children.length > 0 && (
        <div className="h-6 w-0.5 bg-gray-400"></div>
      )}

      {/* CHILDREN BLOCK */}
      {open && node.children && node.children.length > 0 && (
        <div ref={containerRef} className="flex flex-col items-center relative">
          {/* HORIZONTAL LINE */}
          <div
            className="absolute top-0 h-0.5 bg-gray-400 transition-all"
            style={{
              width: lineStyle.width,
              left: lineStyle.left,
            }}
          />

          <div className="flex mt-0">
            {node.children.map((child, i) => (
              <div
                key={child.id}
                ref={(el) => {
                  childRefs.current[i] = el;
                }}
                className="flex flex-col items-center mx-6"
              >
                <div className="w-0.5 h-4 bg-gray-400"></div>
                <TreeNode node={child} update={update} isRoot={false} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
