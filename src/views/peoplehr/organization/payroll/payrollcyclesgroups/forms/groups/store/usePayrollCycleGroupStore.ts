"use client";

import { create } from "zustand";
import type { PayrollGroup, SalaryAdjustment } from "../types";

type PanelState = {
  open: boolean;
  mode: "add" | "edit";
  groupId: string | null;
  adjustmentId: string | null;
};

type PayrollCycleGroupStore = {
  /* ========= CYCLE SELECTION ========= */
  selectedCycle: string | null;
  setSelectedCycle: (id: string) => void;

  /* ========= GROUPS ========= */
  allGroups: PayrollGroup[];
  assignedGroups: string[];

  setGroups: (groups: PayrollGroup[]) => void;
  assignGroup: (groupId: string) => void;
  removeGroup: (groupId: string) => void;

  /* ========= ADJUSTMENTS ========= */
  adjustments: Record<string, SalaryAdjustment[]>;

  addAdjustment: (groupId: string, adj: Omit<SalaryAdjustment, "id">) => void;
  updateAdjustment: (
    groupId: string,
    adjustmentId: string,
    patch: Partial<SalaryAdjustment>
  ) => void;
  removeAdjustment: (groupId: string, adjustmentId: string) => void;

  /* ========= SLIDE PANEL ========= */
  panel: PanelState;
  openAddPanel: (groupId: string) => void;
  openEditPanel: (groupId: string, adjustmentId: string) => void;
  closePanel: () => void;
};

export const usePayrollCycleGroupStore = create<PayrollCycleGroupStore>(
  (set, get) => ({
    /* ----- CYCLE SELECTION ----- */
    selectedCycle: "",
    setSelectedCycle: (id) => set({ selectedCycle: id }),

    /* ----- GROUPS ----- */
    allGroups: [
      { id: "g1", name: "Management", shortName: "MGMT" },
      { id: "g2", name: "Staff", shortName: "STF" },
      { id: "g3", name: "Workers", shortName: "WRK" },
      { id: "g4", name: "Interns", shortName: "INT" },
    ],
    assignedGroups: [],

    setGroups: (groups) => set({ allGroups: groups }),

    assignGroup: (groupId) =>
      set((state) =>
        state.assignedGroups.includes(groupId)
          ? state
          : { assignedGroups: [...state.assignedGroups, groupId] }
      ),

    removeGroup: (groupId) =>
      set((state) => {
        const { [groupId]: _removed, ...restAdj } = state.adjustments;
        return {
          assignedGroups: state.assignedGroups.filter((id) => id !== groupId),
          adjustments: restAdj,
        };
      }),

    /* ----- ADJUSTMENTS ----- */
    adjustments: {},

    addAdjustment: (groupId, adj) =>
      set((state) => {
        const list = state.adjustments[groupId] || [];
        const newAdj: SalaryAdjustment = {
          id: Math.random().toString(36).slice(2), // string id
          ...adj,
        };
        return {
          adjustments: {
            ...state.adjustments,
            [groupId]: [...list, newAdj],
          },
        };
      }),

    updateAdjustment: (groupId, adjustmentId, patch) =>
      set((state) => {
        const list = state.adjustments[groupId] || [];
        const updated = list.map((a) =>
          a.id === adjustmentId ? { ...a, ...patch } : a
        );
        return {
          adjustments: {
            ...state.adjustments,
            [groupId]: updated,
          },
        };
      }),

    removeAdjustment: (groupId, adjustmentId) =>
      set((state) => {
        const list = state.adjustments[groupId] || [];
        return {
          adjustments: {
            ...state.adjustments,
            [groupId]: list.filter((a) => a.id !== adjustmentId),
          },
        };
      }),

    /* ----- PANEL ----- */
    panel: {
      open: false,
      mode: "add",
      groupId: null,
      adjustmentId: null,
    },

    openAddPanel: (groupId) =>
      set({
        panel: {
          open: true,
          mode: "add",
          groupId,
          adjustmentId: null,
        },
      }),

    openEditPanel: (groupId, adjustmentId) =>
      set({
        panel: {
          open: true,
          mode: "edit",
          groupId,
          adjustmentId,
        },
      }),

    closePanel: () =>
      set({
        panel: {
          open: false,
          mode: "add",
          groupId: null,
          adjustmentId: null,
        },
      }),
  })
);
