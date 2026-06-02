"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { RowData } from "@/compos/DataTablePro/types";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Check, ChevronDown, Trash2, Plus } from "lucide-react";

export const teamMembershipFormMeta = {
  title: "Team Membership",
  subtitle: "Assign employees to a team with effective dates.",
};

type Props = {
  action: "new" | "edit" | "clone" | string;
  row: RowData | null;
  onClose: () => void;
  onTitleChange: (t: string, s: string) => void;
};

type Emp = {
  id: string;
  code: string;
  name: string;
  role: string;
};

type MemberRow = {
  id: string;
  empId: string;
  empCode: string;
  empName: string;
  role: string;
  from: string;
  to: string;
  status: "active" | "inactive";
};

function uid() {
  // @ts-ignore
  return (globalThis.crypto?.randomUUID?.() as string) || `tm_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function toDateStr(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function EmployeeSelect({
  valueId,
  employees,
  onSelect,
}: {
  valueId: string;
  employees: Emp[];
  onSelect: (emp: Emp) => void;
}) {
  const selected = employees.find((e) => e.id === valueId);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "w-full border px-2 py-2 rounded-none text-xs bg-[hsl(var(--background))] flex items-center justify-between gap-2",
            "hover:border-[hsl(var(--primary))]"
          )}
        >
          <span className={cn("truncate", selected ? "text-foreground" : "text-muted-foreground")}>
            {selected ? selected.name : "Select employee"}
          </span>
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        </button>
      </PopoverTrigger>

      <PopoverContent className="p-0 rounded-none w-[360px]" align="start">
        <Command>
          <CommandInput placeholder="Search employee…" className="text-xs" />
          <CommandEmpty>No employee found.</CommandEmpty>

          <CommandGroup className="max-h-[260px] overflow-auto">
            {employees.map((e) => (
              <CommandItem
                key={e.id}
                value={`${e.name} ${e.code} ${e.role}`}
                onSelect={() => onSelect(e)}
                className="text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate">{e.name}</div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {e.code} • {e.role}
                  </div>
                </div>

                {selected?.id === e.id ? <Check className="w-4 h-4" /> : null}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default function TeamMembershipForm({ action, row, onClose, onTitleChange }: Props) {
  // ✅ team is master -> show read-only
  const [team, setTeam] = useState<any>({
    teamCode: "",
    teamName: "",
    businessUnit: "",
    site: "",
    notes: "",
  });

  // dummy employees (later API)
  const EMPLOYEES: Emp[] = useMemo(
    () => [
      { id: "e1", code: "E-2001", name: "Salman Khan", role: "Supervisor" },
      { id: "e2", code: "E-2019", name: "Vikas Rao", role: "Guard" },
      { id: "e3", code: "E-2024", name: "Nisha Verma", role: "Guard" },
      { id: "e4", code: "E-1007", name: "Meera Iyer", role: "Coordinator" },
      { id: "e5", code: "E-1012", name: "Amit Shah", role: "Admin Exec" },
    ],
    []
  );

  const [members, setMembers] = useState<MemberRow[]>([]);

  useEffect(() => {
    if (action === "new") onTitleChange("Assign Team Members", "Select employees and set effective dates.");
    else onTitleChange(teamMembershipFormMeta.title, teamMembershipFormMeta.subtitle);
  }, [action, onTitleChange]);

  useEffect(() => {
    // row can come from Team grid OR from Shift assignment row — handle both safely
    const src: any = row || {};

    setTeam({
      teamCode: String(src.teamCode || src.team_code || ""),
      teamName: String(src.teamName || src.team_name || ""),
      businessUnit: String(src.businessUnit || src.business_unit || ""),
      site: String(src.site || src.location || ""),
      notes: String(src.notes || ""),
    });

    const list = Array.isArray(src.members) ? src.members : [];
    const today = toDateStr(new Date());

    setMembers(
      list.length
        ? list.map((m: any) => {
            const found = EMPLOYEES.find((e) => e.code === String(m.empCode || ""));
            return {
              id: uid(),
              empId: String(found?.id || ""),
              empCode: String(m.empCode || found?.code || ""),
              empName: String(m.name || m.empName || found?.name || ""),
              role: String(m.role || found?.role || ""),
              from: String(m.from || today),
              to: String(m.to || ""),
              status: (String(m.status || "active").toLowerCase() === "inactive" ? "inactive" : "active") as
                | "active"
                | "inactive",
            };
          })
        : [
            {
              id: uid(),
              empId: "",
              empCode: "",
              empName: "",
              role: "",
              from: today,
              to: "",
              status: "active",
            },
          ]
    );
  }, [row, EMPLOYEES]);

  const updateRow = (id: string, patch: Partial<MemberRow>) => {
    setMembers((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    const today = toDateStr(new Date());
    setMembers((prev) => [
      ...prev,
      { id: uid(), empId: "", empCode: "", empName: "", role: "", from: today, to: "", status: "active" },
    ]);
  };

  const removeRow = (id: string) => setMembers((prev) => prev.filter((r) => r.id !== id));

  const validate = () => {
    if (!team.teamCode || !team.teamName) return "Team is required.";
    if (!members.length) return "Add at least 1 member.";
    for (const r of members) {
      if (!r.empId) return "Select employee for all rows.";
      if (!r.from) return "From date is required.";
    }
    return "";
  };

  const submit = () => {
    const err = validate();
    if (err) return toast.error(err);

    toast.success("Team members saved (dummy).");
    onClose();
  };

  return (
    <div className="w-full h-full overflow-auto bg-[hsl(var(--background))]">
      <div className="max-w-6xl mx-auto p-3 md:p-4">
        <div className="border bg-[hsl(var(--card))] p-4 md:p-5 rounded-none flex flex-col gap-3">
          {/* ✅ Team master fields read-only */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-12 md:col-span-3">
              <div className="text-xs text-muted-foreground mb-1">Team Code</div>
              <input
                value={team.teamCode}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
              />
            </div>

            <div className="col-span-12 md:col-span-6">
              <div className="text-xs text-muted-foreground mb-1">Team Name</div>
              <input
                value={team.teamName}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-xs text-muted-foreground mb-1">Business Unit</div>
              <input
                value={team.businessUnit}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <div className="text-xs text-muted-foreground mb-1">Site</div>
              <input
                value={team.site}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
              />
            </div>

            <div className="col-span-12 md:col-span-9">
              <div className="text-xs text-muted-foreground mb-1">Notes</div>
              <input
                value={team.notes}
                readOnly
                className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
              />
            </div>
          </div>

          {/* Members table */}
          <div className="border rounded-none">
            <div className="px-3 py-2 border-b flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Members</div>
                <div className="text-xs text-muted-foreground">Employee Name is searchable. Code/Role are read-only.</div>
              </div>

              <Button variant="outline" className="rounded-none h-8" onClick={addRow}>
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>

            <div className="w-full overflow-auto">
              <div className="min-w-[980px]">
                <div className="grid grid-cols-12 gap-0 border-b text-xs text-muted-foreground">
                  <div className="col-span-1 px-2 py-2 border-r">S.No</div>
                  <div className="col-span-4 px-2 py-2 border-r">Employee</div>
                  <div className="col-span-2 px-2 py-2 border-r">Emp Code</div>
                  <div className="col-span-2 px-2 py-2 border-r">Role</div>
                  <div className="col-span-1 px-2 py-2 border-r">From</div>
                  <div className="col-span-1 px-2 py-2 border-r">To</div>
                  <div className="col-span-1 px-2 py-2">Status</div>
                </div>

                {members.map((r, idx) => (
                  <div key={r.id} className="grid grid-cols-12 gap-0 border-b">
                    <div className="col-span-1 px-2 py-2 border-r text-xs text-muted-foreground flex items-center justify-between">
                      <span>{idx + 1}</span>
                      <button
                        type="button"
                        className="ml-2 text-muted-foreground hover:text-foreground"
                        title="Remove"
                        onClick={() => removeRow(r.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="col-span-4 px-2 py-1 border-r">
                      <EmployeeSelect
                        valueId={r.empId}
                        employees={EMPLOYEES}
                        onSelect={(emp) => {
                          updateRow(r.id, {
                            empId: emp.id,
                            empName: emp.name,
                            empCode: emp.code,
                            role: emp.role,
                          });
                        }}
                      />
                    </div>

                    {/* ✅ read-only */}
                    <div className="col-span-2 px-2 py-1 border-r">
                      <input
                        value={r.empCode}
                        readOnly
                        className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
                      />
                    </div>

                    {/* ✅ read-only */}
                    <div className="col-span-2 px-2 py-1 border-r">
                      <input
                        value={r.role}
                        readOnly
                        className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs text-muted-foreground"
                      />
                    </div>

                    <div className="col-span-1 px-2 py-1 border-r">
                      <input
                        type="date"
                        value={r.from}
                        onChange={(e) => updateRow(r.id, { from: e.target.value })}
                        className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs"
                      />
                    </div>

                    <div className="col-span-1 px-2 py-1 border-r">
                      <input
                        type="date"
                        value={r.to}
                        onChange={(e) => updateRow(r.id, { to: e.target.value })}
                        className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs"
                      />
                    </div>

                    <div className="col-span-1 px-2 py-1">
                      <select
                        value={r.status}
                        onChange={(e) => updateRow(r.id, { status: e.target.value as any })}
                        className="w-full border px-2 py-2 rounded-none bg-[hsl(var(--background))] text-xs"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-2 gap-3">
            <Button variant="outline" className="rounded-none" onClick={onClose}>
              Cancel
            </Button>
            <Button className="rounded-none" onClick={submit}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

(TeamMembershipForm as any).formMeta = teamMembershipFormMeta;
