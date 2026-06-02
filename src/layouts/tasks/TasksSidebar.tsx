// src\layouts\rightSidebars\TasksSidebar.tsx

"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  User,
  Clock,
  CheckCircle2,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  Dot,
} from "lucide-react";

// 🔹 Simple Badge fallback (remove if you already have shadcn/ui/badge)
function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2 py-[2px] text-[10px] font-medium whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  );
}

interface Remark {
  id: number;
  text: string;
  date: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  assignedBy: string;
  assignedDate: string;
  completionDate: string;
  status: "in-progress" | "completed" | "overdue";
  remarks: Remark[];
}

// 🔹 Sample Data
const mockTasks: Task[] = [
  {
    id: 1,
    title: "Design HR Dashboard",
    description: "Create dashboard wireframes and finalize the layout.",
    assignedBy: "Amit Sharma",
    assignedDate: "2025-11-05",
    completionDate: "2025-11-12",
    status: "in-progress",
    remarks: [
      { id: 1, text: "Initial layout done", date: "2025-11-06" },
      { id: 2, text: "Awaiting feedback", date: "2025-11-08" },
    ],
  },
  {
    id: 2,
    title: "Employee Leave Report",
    description: "Generate leave summary for last quarter.",
    assignedBy: "Riya Patel",
    assignedDate: "2025-11-03",
    completionDate: "2025-11-09",
    status: "completed",
    remarks: [
      { id: 1, text: "Report verified and closed", date: "2025-11-09" },
    ],
  },
  {
    id: 3,
    title: "Payroll Module Testing",
    description: "Run regression tests for November payroll cycle.",
    assignedBy: "Manish Kumar",
    assignedDate: "2025-11-07",
    completionDate: "2025-11-15",
    status: "in-progress",
    remarks: [],
  },
  {
    id: 4,
    title: "Vendor Audit Closure",
    description: "Close audit findings and upload evidence.",
    assignedBy: "QA Lead",
    assignedDate: "2025-11-01",
    completionDate: "2025-11-07",
    status: "overdue",
    remarks: [
      { id: 1, text: "Waiting for vendor evidence", date: "2025-11-10" },
    ],
  },
];

function statusTone(s: Task["status"]) {
  if (s === "overdue")
    return "border-red-600 text-red-600 dark:text-red-400 bg-red-500/5";
  return s === "completed"
    ? "border-green-600 text-green-600 dark:text-green-400 bg-green-500/5"
    : "border-amber-600 text-amber-600 dark:text-amber-400 bg-amber-500/5";
}

function statusLabel(s: Task["status"]) {
  if (s === "overdue") return "Overdue";
  return s === "completed" ? "Completed" : "In Progress";
}

export default function TasksSidebar() {
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [showRemarks, setShowRemarks] = useState<number | null>(null);
  const [newRemark, setNewRemark] = useState("");
  const [showTodo, setShowTodo] = useState(true);
  const [showInProgress, setShowInProgress] = useState(true);
  const [showOverdue, setShowOverdue] = useState(true);

  const [search, setSearch] = useState("");

  const toggleExpand = (id: number) => {
    setExpanded(expanded === id ? null : id);
    setShowRemarks(null);
    setNewRemark("");
  };

  const toggleRemarks = (id: number) => {
    setShowRemarks(showRemarks === id ? null : id);
  };

  const handleStatusChange = (
    id: number,
    newStatus: "in-progress" | "completed"
  ) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task
      )
    );
  };

  const handleSubmit = (id: number) => {
    if (!newRemark.trim()) return;

    setTasks((prev) =>
      prev
        .map((task) =>
          task.id === id
            ? {
                ...task,
                remarks: [
                  ...task.remarks,
                  {
                    id: Date.now(),
                    text: newRemark,
                    date: new Date().toISOString().split("T")[0],
                  },
                ],
              }
            : task
        )
        .filter((task) => {
          const t = prev.find((p) => p.id === id);
          return !(t && t.id === id && t.status === "completed");
        })
    );

    setExpanded(null);
    setNewRemark("");
  };

  // 🔹 Filtering
  const filteredTasks = tasks
    .filter(
      (t) =>
        (showTodo && t.status === "completed") ||
        (showInProgress && t.status === "in-progress") ||
        (showOverdue && t.status === "overdue")
    )
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));

  const counts = useMemo(() => {
    const overdue = tasks.filter((t) => t.status === "overdue").length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const inprog = tasks.filter((t) => t.status === "in-progress").length;
    return { completed, inprog, overdue, total: tasks.length };
  }, [tasks]);


  return (
    <div className="flex flex-col h-full overflow-hidden border bg-[hsl(var(--card))]">
      {/* Top header strip (matches your compact dashboard cards) */}
      <div className="px-3 py-2 border-b flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold truncate">Tasks</div>
          <div className="text-[10px] text-muted-foreground truncate">
            Assigned • updates • remarks
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Badge className="border-[hsl(var(--border))] text-muted-foreground bg-transparent">
            <span className="inline-flex items-center gap-1">
              <Dot className="w-3 h-3" />
              {counts.total}
            </span>
          </Badge>
        </div>
      </div>

      <div className="p-3 overflow-y-auto">
        {/* Controls */}
        <div className="border bg-[hsl(var(--card))]">
          <div className="px-2 py-2 border-b flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-[11px] text-muted-foreground">
              <Filter className="w-3 h-3" />
              Filters
            </div>

            <div className="relative w-[170px]">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={cn(
                  "h-8 w-full pl-7 pr-2 text-[11px]",
                  "border bg-[hsl(var(--background))]",
                  "focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                )}
              />
            </div>
          </div>

          <div className="px-2 py-2 flex items-center justify-between gap-2">
            {/* To-Do (Completed) */}
            <label className="inline-flex items-center gap-2 text-[11px] select-none border px-2 py-1 bg-green-500/5 text-green-600 dark:text-green-400 border-green-600">
              <input
                type="checkbox"
                checked={showTodo}
                onChange={() => setShowTodo((p) => !p)}
              />
              To-Do
              <Badge className="border-green-600 text-green-600 dark:text-green-400 bg-transparent">
                {counts.completed}
              </Badge>
            </label>

            {/* In-Progress */}
            <label className="inline-flex items-center gap-2 text-[11px] select-none border px-2 py-1 bg-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-600">
              <input
                type="checkbox"
                checked={showInProgress}
                onChange={() => setShowInProgress((p) => !p)}
              />
              In-Progress
              <Badge className="border-amber-600 text-amber-600 dark:text-amber-400 bg-transparent">
                {counts.inprog}
              </Badge>
            </label>

            {/* Overdue */}
            <label className="inline-flex items-center gap-2 text-[11px] select-none border px-2 py-1 bg-red-500/5 text-red-600 dark:text-red-400 border-red-600">
              <input
                type="checkbox"
                checked={showOverdue}
                onChange={() => setShowOverdue((p) => !p)}
              />
              Overdue
              <Badge className="border-red-600 text-red-600 dark:text-red-400 bg-transparent">
                {counts.overdue}
              </Badge>
            </label>
          </div>
        </div>

        {/* Empty state */}
        {filteredTasks.length === 0 && (
          <div className="border mt-3 p-6 text-center bg-[hsl(var(--card))]">
            <div className="text-[11px] text-muted-foreground">
              No tasks found.
            </div>
          </div>
        )}

        {/* Task list */}
        <div className="mt-3 space-y-2">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={cn(
                "border bg-[hsl(var(--card))]",
                "transition-colors hover:border-[hsl(var(--primary))]"
              )}
            >
              {/* Header */}
              <div className="p-3 border-b">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold truncate">
                      {task.title}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                      {task.description}
                    </div>
                  </div>

                  <Badge
                    className={cn("px-2 py-[2px]", statusTone(task.status))}
                  >
                    {statusLabel(task.status)}
                  </Badge>
                </div>

                {/* Info row */}
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3 h-3" /> {task.assignedBy}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" /> {task.assignedDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {task.completionDate}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="p-2 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-none h-7 text-[11px]"
                  onClick={() => toggleRemarks(task.id)}
                >
                  <MessageSquare size={14} className="mr-1" />
                  Remarks
                  <span className="ml-2 text-[10px] text-muted-foreground">
                    ({task.remarks.length})
                  </span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-none h-7 text-[11px]"
                  onClick={() => toggleExpand(task.id)}
                >
                  {expanded === task.id ? (
                    <>
                      <ChevronUp size={14} className="mr-1" /> Close
                    </>
                  ) : (
                    <>
                      <ChevronDown size={14} className="mr-1" /> Update
                    </>
                  )}
                </Button>
              </div>

              {/* Remarks */}
              {showRemarks === task.id && (
                <div className="border-t">
                  <div className="max-h-[160px] overflow-auto">
                    <table className="w-full text-[11px]">
                      <thead className="sticky top-0 bg-[hsl(var(--card))] border-b">
                        <tr className="text-left">
                          <th className="p-2 border-r w-[90px]">Date</th>
                          <th className="p-2">Remark</th>
                        </tr>
                      </thead>
                      <tbody>
                        {task.remarks.length > 0 ? (
                          task.remarks.map((r) => (
                            <tr key={r.id} className="border-b">
                              <td className="p-2 border-r text-[10px] text-muted-foreground">
                                {r.date}
                              </td>
                              <td className="p-2">{r.text}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={2}
                              className="p-3 text-[10px] text-muted-foreground"
                            >
                              No remarks yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Update form */}
              {expanded === task.id && (
                <div className="border-t bg-[hsl(var(--background))]">
                  <div className="p-3 space-y-3">
                    <div className="flex flex-wrap gap-4">
                      <label className="inline-flex items-center gap-2 text-[11px] text-muted-foreground">
                        <input
                          type="radio"
                          name={`status-${task.id}`}
                          checked={task.status === "in-progress"}
                          onChange={() =>
                            handleStatusChange(task.id, "in-progress")
                          }
                        />
                        In-Progress
                      </label>

                      <label className="inline-flex items-center gap-2 text-[11px] text-muted-foreground">
                        <input
                          type="radio"
                          name={`status-${task.id}`}
                          checked={task.status === "completed"}
                          onChange={() =>
                            handleStatusChange(task.id, "completed")
                          }
                        />
                        Completed
                      </label>
                    </div>

                    <Textarea
                      placeholder="Write your remark..."
                      value={newRemark}
                      onChange={(e) => setNewRemark(e.target.value)}
                      className="min-h-[70px] text-[11px] rounded-none"
                    />

                    <div className="flex items-center justify-between">
                      <div className="text-[10px] text-muted-foreground">
                        Submit adds a remark and closes this panel.
                      </div>

                      <Button
                        size="sm"
                        className="rounded-none h-8 text-[11px] bg-[#142d55] text-white hover:bg-[#1b366e]"
                        onClick={() => handleSubmit(task.id)}
                      >
                        <CheckCircle2 size={14} className="mr-1" /> Submit
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
