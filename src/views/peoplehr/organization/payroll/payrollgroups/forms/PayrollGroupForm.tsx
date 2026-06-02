"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RowData } from "@/compos/DataTablePro/types";
import {
  Plus,
  Calculator,
  Trash2,
  Info,
  ArrowRight,
  IndianRupee,
} from "lucide-react";

export const payrollGroupFormMeta = {
  title: "Update Payroll Group",
  subtitle: "Configure salary structure using salary components.",
};

type PayrollGroupFormProps = {
  row?: RowData | null;
  action?: string | null; // "new" | "edit"
  onClose?: () => void;
  onTitleChange?: (title: string, subtitle: string) => void;
};

/* ========== TYPES ========== */

type SalaryComponentMaster = {
  id: string;
  code: string;
  name: string;
  shortName?: string;
  type: "earning" | "deduction";
  isMandatory?: boolean;
  defaultCalcType: "fixed" | "percent";
  defaultAmount?: number;
  defaultPercent?: number;
};

type GroupLine = {
  id: string;
  componentId: string;
  code: string;
  name: string;
  type: "earning" | "deduction";
  calcType: "fixed" | "percent";
  amount: number | null;
  percent: number | null;
  baseOn: "gross"; // can extend later
  seq: number;
};

/* ========== DUMMY COMPONENT MASTER ==========
   Mandatory components at top.
============================================= */

const COMPONENT_MASTER: SalaryComponentMaster[] = [
  {
    id: "BASIC",
    code: "BASIC",
    name: "Basic Salary",
    shortName: "Basic",
    type: "earning",
    isMandatory: true,
    defaultCalcType: "percent",
    defaultPercent: 40,
  },
  {
    id: "HRA",
    code: "HRA",
    name: "House Rent Allowance",
    shortName: "HRA",
    type: "earning",
    isMandatory: true,
    defaultCalcType: "percent",
    defaultPercent: 20,
  },
  {
    id: "PF",
    code: "PF",
    name: "Provident Fund",
    shortName: "PF",
    type: "deduction",
    isMandatory: true,
    defaultCalcType: "percent",
    defaultPercent: 12,
  },
  // Optional earnings
  {
    id: "OA",
    code: "OA",
    name: "Other Allowance",
    shortName: "OA",
    type: "earning",
    isMandatory: false,
    defaultCalcType: "fixed",
    defaultAmount: 1000,
  },
  // Optional deductions
  {
    id: "PT",
    code: "PT",
    name: "Professional Tax",
    shortName: "PT",
    type: "deduction",
    isMandatory: false,
    defaultCalcType: "fixed",
    defaultAmount: 200,
  },
];

function createLineFromMaster(
  master: SalaryComponentMaster,
  seq: number
): GroupLine {
  return {
    id: `${master.id}-${seq}`,
    componentId: master.id,
    code: master.code,
    name: master.name,
    type: master.type,
    calcType: master.defaultCalcType,
    amount: master.defaultAmount ?? null,
    percent: master.defaultPercent ?? null,
    baseOn: "gross",
    seq,
  };
}

/* ========== MAIN COMPONENT ========== */

export default function PayrollGroupForm({
  row,
  action,
  onClose,
  onTitleChange,
}: PayrollGroupFormProps) {
  // Group meta (top of middle)
  const [groupMeta, setGroupMeta] = useState({
    groupCode: (row?.groupCode as string) || "",
    groupName: (row?.groupName as string) || "",
    payFrequency: (row?.payFrequency as string) || "monthly",
    description: (row?.description as string) || "",
  });

  // Group composition lines
  const [lines, setLines] = useState<GroupLine[]>([]);

  // Reference gross for preview calc
  const [refGross, setRefGross] = useState<number>(30000);

  // ---------- TITLE META ----------
  useEffect(() => {
    if (!onTitleChange) return;

    if (action === "new") {
      onTitleChange(
        "New Payroll Group",
        "Build payroll structure using salary components."
      );
    } else {
      onTitleChange(
        payrollGroupFormMeta.title,
        payrollGroupFormMeta.subtitle
      );
    }
  }, [action, onTitleChange]);

  // ---------- INITIAL LINES ----------
  useEffect(() => {
    // For now always ensure mandatory components exist
    const mandatory = COMPONENT_MASTER.filter((m) => m.isMandatory);
    const initial: GroupLine[] = mandatory.map((m, idx) =>
      createLineFromMaster(m, idx + 1)
    );
    setLines(initial);
  }, []);

  // ---------- HELPERS ----------

  const hasComponent = (compId: string) =>
    lines.some((l) => l.componentId === compId);

  const addComponent = (m: SalaryComponentMaster) => {
    if (hasComponent(m.id)) return; // group can't have same component twice
    setLines((prev) => {
      const seq = prev.length ? Math.max(...prev.map((p) => p.seq)) + 1 : 1;
      return [...prev, createLineFromMaster(m, seq)];
    });
  };

  const removeLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const updateLine = (id: string, patch: Partial<GroupLine>) => {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  };

  const sortedComponents = useMemo(() => {
    const mandatory = COMPONENT_MASTER.filter((m) => m.isMandatory);
    const optional = COMPONENT_MASTER.filter((m) => !m.isMandatory);
    return [...mandatory, ...optional];
  }, []);

  // ---------- CALCULATION PREVIEW ----------
  const { totalEarnings, totalDeductions, netPay, earningLines, deductionLines } =
    useMemo(() => {
      let earnings = 0;
      let deductions = 0;

      const calcAmount = (line: GroupLine): number => {
        if (line.calcType === "fixed") {
          return line.amount ? Number(line.amount) : 0;
        }
        // percent-of-gross preview
        if (line.percent) {
          return (Number(line.percent) / 100) * refGross;
        }
        return 0;
      };

      const earningLines = lines.filter((l) => l.type === "earning");
      const deductionLines = lines.filter((l) => l.type === "deduction");

      earningLines.forEach((l) => {
        earnings += calcAmount(l);
      });

      deductionLines.forEach((l) => {
        deductions += calcAmount(l);
      });

      return {
        totalEarnings: Math.round(earnings),
        totalDeductions: Math.round(deductions),
        netPay: Math.round(earnings - deductions),
        earningLines,
        deductionLines,
      };
    }, [lines, refGross]);

  const submitGroup = () => {
    // TODO: send groupMeta + lines to backend
    // console.log("PAYROLL GROUP META:", groupMeta);
    // console.log("PAYROLL GROUP LINES:", lines);
    // onClose?.();
  };

  // ========== UI ==========

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="w-full h-full flex flex-col md:flex-row gap-3 p-3 md:p-4">
        {/* LEFT: COMPONENT MASTER LIST */}
        <div className="w-full md:w-1/4 border bg-[hsl(var(--card))] flex flex-col">
          <div className="border-b px-3 py-2 flex items-center justify-between text-xs">
            <span className="font-semibold">Available Components</span>
            <span className="text-muted-foreground text-[10px]">
              Mandatory at top
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-auto px-2 py-2 space-y-2">
            {sortedComponents.map((m) => {
              const already = hasComponent(m.id);
              return (
                <div
                  key={m.id}
                  className={cn(
                    "border px-2 py-2 flex items-center justify-between gap-2 text-[11px]",
                    m.isMandatory && "border-green-600"
                  )}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold truncate">
                      {m.code} • {m.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {m.type === "earning" ? "Earning" : "Deduction"}
                      {m.isMandatory && " • Mandatory"}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-7 w-7 border text-xs"
                    disabled={already}
                    onClick={() => addComponent(m)}
                    title={
                      already
                        ? "Already in group"
                        : "Add component to group"
                    }
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* MIDDLE: GROUP META + LINES */}
        <div className="w-full md:w-1/2 border bg-[hsl(var(--card))] flex flex-col">
          {/* Group header */}
          <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5 text-[11px]">
              <span className="font-semibold text-xs">Payroll Group</span>
              <span className="text-muted-foreground">
                Code, name and frequency of this group.
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-8 px-3 text-xs"
              onClick={submitGroup}
            >
              <Calculator className="w-3 h-3 mr-1" />
              Save Group
            </Button>
          </div>

          {/* Group meta inputs */}
          <div className="px-3 py-3 border-b grid grid-cols-1 md:grid-cols-4 gap-2 text-[11px]">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-muted-foreground">
                Group Code
              </label>
              <input
                className="border px-2 py-1 text-xs bg-transparent"
                value={groupMeta.groupCode}
                onChange={(e) =>
                  setGroupMeta((p) => ({ ...p, groupCode: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-[10px] text-muted-foreground">
                Group Name
              </label>
              <input
                className="border px-2 py-1 text-xs bg-transparent"
                value={groupMeta.groupName}
                onChange={(e) =>
                  setGroupMeta((p) => ({ ...p, groupName: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-muted-foreground">
                Pay Frequency
              </label>
              <select
                className="border px-2 py-1 text-xs bg-transparent"
                value={groupMeta.payFrequency}
                onChange={(e) =>
                  setGroupMeta((p) => ({
                    ...p,
                    payFrequency: e.target.value,
                  }))
                }
              >
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-Weekly</option>
              </select>
            </div>
            <div className="flex flex-col gap-1 md:col-span-4">
              <label className="text-[10px] text-muted-foreground">
                Description
              </label>
              <textarea
                className="border px-2 py-1 text-xs bg-transparent min-h-[40px]"
                value={groupMeta.description}
                onChange={(e) =>
                  setGroupMeta((p) => ({
                    ...p,
                    description: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          {/* Group lines */}
          <div className="flex-1 min-h-0 overflow-auto px-3 py-2 text-[11px] space-y-2">
            {lines.length === 0 && (
              <p className="text-[11px] text-muted-foreground">
                No components in this group. Add from the left panel.
              </p>
            )}

            {lines
              .slice()
              .sort((a, b) => a.seq - b.seq)
              .map((line) => (
                <div
                  key={line.id}
                  className={cn(
                    "border px-2 py-2 grid grid-cols-12 gap-1 items-center",
                    line.type === "earning"
                      ? "border-emerald-600/70"
                      : "border-rose-600/70"
                  )}
                >
                  {/* Code + name */}
                  <div className="col-span-4 flex flex-col min-w-0">
                    <span className="font-semibold truncate">
                      {line.code} • {line.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {line.type === "earning" ? "Earning" : "Deduction"}
                    </span>
                  </div>

                  {/* Calc type */}
                  <div className="col-span-3 flex flex-col gap-1">
                    <label className="text-[10px] text-muted-foreground">
                      Calc Type
                    </label>
                    <select
                      className="border px-1.5 py-1 text-[11px] bg-transparent"
                      value={line.calcType}
                      onChange={(e) =>
                        updateLine(line.id, {
                          calcType: e.target.value as GroupLine["calcType"],
                        })
                      }
                    >
                      <option value="fixed">Fixed Amount</option>
                      <option value="percent">% of Gross</option>
                    </select>
                  </div>

                  {/* Amount / Percent */}
                  {line.calcType === "fixed" ? (
                    <div className="col-span-3 flex flex-col gap-1">
                      <label className="text-[10px] text-muted-foreground">
                        Amount
                      </label>
                      <input
                        type="number"
                        className="border px-1.5 py-1 text-[11px] bg-transparent"
                        value={line.amount ?? ""}
                        onChange={(e) =>
                          updateLine(line.id, {
                            amount:
                              e.target.value === ""
                                ? null
                                : Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  ) : (
                    <div className="col-span-3 flex flex-col gap-1">
                      <label className="text-[10px] text-muted-foreground">
                        Percent of Gross
                      </label>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          className="border px-1.5 py-1 text-[11px] bg-transparent w-full"
                          value={line.percent ?? ""}
                          onChange={(e) =>
                            updateLine(line.id, {
                              percent:
                                e.target.value === ""
                                  ? null
                                  : Number(e.target.value),
                            })
                          }
                        />
                        <span className="text-[10px] text-muted-foreground">
                          %
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Remove */}
                  <div className="col-span-2 flex items-center justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 border"
                      onClick={() => removeLine(line.id)}
                      disabled={
                        COMPONENT_MASTER.find(
                          (m) => m.id === line.componentId
                        )?.isMandatory
                      }
                      title="Remove from group"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* RIGHT: LIVE CALC PREVIEW */}
        <div className="w-full md:w-1/4 border bg-[hsl(var(--card))] flex flex-col text-[11px]">
          <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Calculator className="w-3 h-3" />
              <span className="font-semibold text-xs">Live Calculation</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Info className="w-3 h-3" />
              <span>Preview using reference gross</span>
            </div>
          </div>

          {/* Reference gross */}
          <div className="px-3 py-2 border-b flex items-center gap-2">
            <label className="text-[10px] text-muted-foreground whitespace-nowrap">
              Reference Gross
            </label>
            <div className="flex items-center gap-1 flex-1">
              <IndianRupee className="w-3 h-3 text-muted-foreground" />
              <input
                type="number"
                className="border px-1.5 py-1 text-[11px] bg-transparent w-full"
                value={refGross}
                onChange={(e) =>
                  setRefGross(
                    e.target.value === "" ? 0 : Number(e.target.value)
                  )
                }
              />
            </div>
          </div>

          {/* Earnings */}
          <div className="px-3 py-2 border-b space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs">Earnings</span>
              <span className="text-[10px] text-muted-foreground">
                {earningLines.length} components
              </span>
            </div>
            {earningLines.length === 0 && (
              <p className="text-[10px] text-muted-foreground">
                No earning components selected.
              </p>
            )}
            {earningLines.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-2 text-[10px]"
              >
                <span className="truncate">
                  {l.code} • {l.name}
                </span>
                <span>
                  {l.calcType === "fixed"
                    ? (l.amount ?? 0).toLocaleString("en-IN")
                    : `${l.percent ?? 0}%`}
                </span>
              </div>
            ))}
            <div className="mt-1 pt-1 border-t flex items-center justify-between text-[10px] font-semibold">
              <span>Total Earnings</span>
              <span>{totalEarnings.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* Deductions */}
          <div className="px-3 py-2 border-b space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-xs">Deductions</span>
              <span className="text-[10px] text-muted-foreground">
                {deductionLines.length} components
              </span>
            </div>
            {deductionLines.length === 0 && (
              <p className="text-[10px] text-muted-foreground">
                No deduction components selected.
              </p>
            )}
            {deductionLines.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-2 text-[10px]"
              >
                <span className="truncate">
                  {l.code} • {l.name}
                </span>
                <span>
                  {l.calcType === "fixed"
                    ? (l.amount ?? 0).toLocaleString("en-IN")
                    : `${l.percent ?? 0}%`}
                </span>
              </div>
            ))}
            <div className="mt-1 pt-1 border-t flex items-center justify-between text-[10px] font-semibold">
              <span>Total Deductions</span>
              <span>{totalDeductions.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* Net */}
          <div className="px-3 py-3 flex flex-col gap-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-muted-foreground">Net Pay Preview</span>
              <ArrowRight className="w-3 h-3 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Net (Ref)</span>
              <span>{netPay.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

(PayrollGroupForm as any).formMeta = payrollGroupFormMeta;
