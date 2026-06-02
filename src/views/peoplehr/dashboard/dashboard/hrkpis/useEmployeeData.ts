// hrm-frontend/src/views/dashboard/hrkpis/useEmployeeData.ts
"use client";

import { useEffect, useState } from "react";

export interface EmployeeInfo {
  id: string;
  name: string;
  position: string;
  department: string;
  joinDate: string;
  location: string;
  role: "employee" | "manager" | "hr";
  profileCompletion: number;

  // KPIs
  pendingTasks: number;
  leaveBalance: number;
  attendanceScore: number;
  performanceScore: number;
}

export function useEmployeeData() {
  const [employee, setEmployee] = useState<EmployeeInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function loadDummy() {
      // 🔥 ALWAYS USING DUMMY DATA — API CALL DISABLED
      setEmployee({
        id: "EMP0193",
        name: "Priya Sharma",
        position: "Senior HR Executive",
        department: "Human Resources",
        joinDate: "2019-07-14",
        role: "manager",
        location: "Mumbai, India",
        profileCompletion: 82,

        pendingTasks: 4,
        leaveBalance: 12,
        attendanceScore: 92,
        performanceScore: 86,
      });

      setLoading(false);
    }

    // ❌ API call disabled for now
    /*
    async function load() {
      try {
        const res = await fetch("/api/employee/dashboard");
        const data = await res.json();
        setEmployee(data);
      } catch (e) {
        console.error("Failed to load employee profile");
        loadDummy();
      } finally {
        setLoading(false);
      }
    }

    load();
    */

    // ✅ DIRECTLY USE DUMMY DATA
    loadDummy();
  }, []);

  return { employee, loading };
}
