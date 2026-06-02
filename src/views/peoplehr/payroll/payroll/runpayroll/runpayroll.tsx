// erp-frontend\src\compos\other\TopBarFilters.tsx
"use client";

import { useMemo, useState } from "react";
import { Filter, RotateCcw, Plus, Download, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import SearchInput from "@/compos/other/SearchInput";
import SmartSelect, { type SmartOption, type SmartSelectValue } from "@/compos/other/SmartSelect";
import { Button } from "@/components/ui/button";

type Props = { className?: string; title?: string };

export default function TopBarFilters({ className, title = "Top Bar" }: Props) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<SmartSelectValue>("");
  const [team, setTeam] = useState<SmartSelectValue>("");
  const [tags, setTags] = useState<SmartSelectValue>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const statusOptions: SmartOption[] = useMemo(() => [
    { label: "All", value: "all" }, { label: "Active", value: "active" }, { label: "Inactive", value: "inactive" },
  ], []);
  const teamOptions: SmartOption[] = useMemo(() => [
    { label: "Team A", value: "A" }, { label: "Team B", value: "B" }, { label: "Team C", value: "C" },
  ], []);
  const tagOptions: SmartOption[] = useMemo(() => [
    { label: "Urgent", value: "urgent" }, { label: "Overdue", value: "overdue" }, { label: "New", value: "new" },
  ], []);

  const reset = () => { setQ(""); setStatus(""); setTeam(""); setTags([]); setMenuOpen(false); };

  const rightControls = (
    <>
      <div className="sd-topbar__field"><SmartSelect type="single" value={status} options={statusOptions} placeholder="Status" onChange={setStatus} /></div>
      <div className="sd-topbar__field"><SmartSelect type="single" value={team} options={teamOptions} placeholder="Team" onChange={setTeam} /></div>
      <div className="sd-topbar__field"><SmartSelect type="multi" value={tags} options={tagOptions} placeholder="Tags" onChange={setTags} /></div>
      <Button type="button" variant="outline" className="sd-topbar__btn" onClick={reset}><RotateCcw className="w-4 h-4 mr-1" />Reset</Button>
      <Button type="button" className="sd-topbar__btn" onClick={() => {}}><Plus className="w-4 h-4 mr-1" />New</Button>
      <Button type="button" variant="outline" className="sd-topbar__btn" onClick={() => {}}><Download className="w-4 h-4 mr-1" />Export</Button>
    </>
  );

  return (
    <div className={cn("sd-topbar border-b border-border bg-[hsl(var(--background))]", className)}>
      <div className="sd-topbar__row">
        <div className="sd-topbar__left">
          <div className="sd-topbar__title">
            <Filter className="w-4 h-4" />
            <span className="font-medium text-foreground">{title}</span>
          </div>

          <div className="sd-topbar__search">
            <SearchInput value={q} onChange={setQ} placeholder="Search…" />
          </div>
        </div>

        <button
          type="button"
          className="sd-topbar__menuBtn"
          aria-label="Open filters"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        <div className="sd-topbar__right">{rightControls}</div>
      </div>

      <div
        className={cn("sd-topbar__overlay", menuOpen && "is-open")}
        onClick={() => setMenuOpen(false)}
      >
        <div className="sd-topbar__panel" onClick={(e) => e.stopPropagation()}>
          <div className="sd-topbar__panelInner">{rightControls}</div>
        </div>
      </div>
    </div>
  );
}
