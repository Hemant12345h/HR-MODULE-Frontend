// hrm-frontend\src\layouts\rightSidebars\CalendarSidebar.tsx

"use client";
import React, { useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
} from "date-fns";
import { useAppTheme } from "@/hooks/useAppTheme";

// mock event data
const mockEvents: Record<string, { title: string; time: string }[]> = {
  "2025-11-02": [{ title: "Monthly Kickoff", time: "9:00 AM" }],
  "2025-11-05": [
    { title: "Team Sync", time: "10:00 AM" },
    { title: "Client Meeting", time: "3:30 PM" },
  ],
  "2025-11-10": [{ title: "Deployment Review", time: "4:00 PM" }],
  "2025-11-12": [
    { title: "HR Interview", time: "11:00 AM" },
    { title: "Performance Check", time: "2:00 PM" },
  ],
  "2025-11-20": [{ title: "Product Demo", time: "2:00 PM" }],
};

export default function CalendarSidebar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState<Date>(today);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const { theme } = useAppTheme();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const handleSelect = (date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    setSelectedDate(key === selectedDate ? null : key);
  };

  const rows = [];
  let days = [];
  let day = startDate;
  let formattedDate = "";

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      const cloneDay = day;
      const key = format(day, "yyyy-MM-dd");
      const events = mockEvents[key];
      const isSelected = selectedDate === key;
      formattedDate = format(day, "d");

      days.push(
        <div
          key={key}
          onClick={() => handleSelect(cloneDay)}
          className={`
            relative z-[9999] flex flex-col items-center justify-start border rounded-lg p-2 cursor-pointer h-[50px]
            transition-all duration-200
            ${
              !isSameMonth(day, monthStart)
                ? "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]/60"
                : isSelected
                ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] border-[hsl(var(--accent))]"
                : "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
            }
          `}
        >
          <span className="text-xs absolute top-0.5 right-0.5">
            {formattedDate}
          </span>

          {/* 🔹 Event badge */}
          {events && (
            <div
              className="
                absolute bottom-2.5 right-3
                bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]
                text-[8px] font-semibold rounded-full w-5 h-5 flex items-center justify-center
              "
              onClick={(e) => {
                e.stopPropagation();
                handleSelect(cloneDay);
              }}
            >
              {events.length}
            </div>
          )}

          {isSameDay(day, today) && (
            <span
              className="
                absolute top-1 left-2 text-[8px]
                bg-green-500 text-white rounded px-1
              "
            >
              Today
            </span>
          )}
        </div>
      );
      day = addDays(day, 1);
    }

    rows.push(
      <div key={day.toString()} className="grid grid-cols-7 gap-1 mb-1">
        {days}
      </div>
    );
    days = [];
  }

  const filteredEvents =
    selectedDate && mockEvents[selectedDate]
      ? mockEvents[selectedDate].filter((e) =>
          e.title.toLowerCase().includes(search.toLowerCase())
        )
      : [];

  return (
    <div
      data-theme={theme}
      className="
        flex flex-col h-full transition-colors duration-300
        bg-[hsl(var(--background))] text-[hsl(var(--foreground))]
      "
    >
      {/* 🔹 Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 w-[60%]">
          <Search
            size={18}
            className="text-[hsl(var(--muted-foreground))]"
          />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              h-8 text-sm
              border-[hsl(var(--input))] bg-[hsl(var(--card))]
              text-[hsl(var(--foreground))]
              focus-visible:ring-[hsl(var(--ring))]
            "
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          className="
            text-xs border-[hsl(var(--border))]
            text-[hsl(var(--foreground))]
            hover:bg-[hsl(var(--muted))] transition-colors
          "
        >
          All Events
        </Button>
      </div>

      {/* 🔸 Month Navigation */}
      <div className="flex items-center justify-between mb-2 px-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePrevMonth}
          className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--accent))]"
        >
          <ChevronLeft size={18} />
        </Button>
        <h2 className="text-sm font-semibold text-[hsl(var(--foreground))]">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleNextMonth}
          className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--accent))]"
        >
          <ChevronRight size={18} />
        </Button>
      </div>

      {/* 🔹 Day Labels */}
      <div className="grid grid-cols-7 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] mb-1 text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      {/* 🔸 Calendar Grid */}
      <div className="flex-1 overflow-y-auto mb-3">{rows}</div>

      {/* 🔹 Events Section */}
      <div className="border-t border-[hsl(var(--border))] pt-2 overflow-y-auto max-h-[200px]">
        {selectedDate ? (
          filteredEvents.length > 0 ? (
            <ul className="space-y-2">
              {filteredEvents.map((ev, i) => (
                <li
                  key={i}
                  className="
                    p-2 rounded-md text-sm
                    bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]
                    transition-colors
                  "
                >
                  <div className="font-medium">{ev.title}</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">
                    {ev.time}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[hsl(var(--muted-foreground))] text-center mt-5">
              No events found.
            </p>
          )
        ) : (
          <p className="text-sm text-[hsl(var(--muted-foreground))] text-center mt-5">
            Select a date to view events.
          </p>
        )}
      </div>
    </div>
  );
}
