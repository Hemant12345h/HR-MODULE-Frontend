// src/config/icons.ts
import type { LucideIcon } from "lucide-react";
import {
  // MAIN MENU ICONS
  Settings as Admin,
  PieChart as Analytics,
  FolderTree as Assets,
  CalendarCheck as Attendance,
  HandCoins as Benefits,
  LayoutDashboard as Dashboard,
  Users as Employees,
  UserCog as ESS,
  LogOut as Exit,
  ShieldCheck as HSE,
  GraduationCap as Learning,
  BadgeInfo as Leaves,
  SquareGanttChart as MSS,
  UserCheck as Onboarding,
  Building2 as Org,
  FileSpreadsheet as Payroll,
  FileBarChart as Performance,
  BriefcaseBusiness as Recruitment,
  BookOpenCheck as Relations,
  Plane as Travel,
  Building2,
  Layers,
  SquarePlus,
  Building,
  FileText,
  FolderPlus,
  Factory,
  Puzzle,
  Table2,
  // ACTION / BUTTON ICONS
  Download,
  Eye,
  Loader2,
  UserCheck,
  UserX,
  XCircle,
  Pencil,
  Trash2,
} from "lucide-react";

/* ---------------------------------------------------------
   MAIN MENU ICONS
--------------------------------------------------------- */
export const MAIN_ICONS: Record<string, LucideIcon> = {
  Admin,
  Analytics,
  Assets,
  Attendance,
  Benefits,
  Dashboard,
  Employees,
  ESS,
  Exit,
  HSE,
  Learning,
  Leaves,
  MSS,
  Onboarding,
  Org,
  Payroll,
  Performance,
  Recruitment,
  Relations,
  Travel,
};

/* ---------------------------------------------------------
   ACTION BUTTON ICONS (generic, other places)
--------------------------------------------------------- */
export const ACTION_ICONS: Record<string, LucideIcon> = {
  Download,
  Eye,
  Loader2,
  UserCheck,
  UserX,
  XCircle,
  Building2,
  Building,
  Factory,
  Puzzle,
  FileText,
  FolderPlus,
  Layers,
  SquarePlus,
  Table2,
};

/* ---------------------------------------------------------
   TABLE ACTION ICONS (backend: edit/delete/view)
--------------------------------------------------------- */
export const TABLE_ACTION_ICONS: Record<string, LucideIcon> = {
  edit: Pencil,
  delete: Trash2,
  view: Eye,
};
