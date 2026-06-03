// src/views/profile/settings/settings.api.ts

import type {
  SaveUserSettingsPayload,
  SettingsMenuItem,
  UserSettingsDTO,
} from "./settings.types";

// -----------------------------
// DUMMY DATA (frontend only)
// -----------------------------

const DUMMY_SETTINGS: UserSettingsDTO = {
  rows: [
    {
      scope: "general",
      key: "menuLayout",
      value_json: "left",
    },
    {
      scope: "general",
      key: "theme",
      value_json: "light",
    },
    {
      scope: "general",
      key: "landingModule",
      value_json: "peoplehr",
    },
    {
      scope: "general",
      key: "landingMenuId",
      value_json: "dashboard",
    },
  ],
};

const DUMMY_MENUS: SettingsMenuItem[] = [
  {
    id: 1,
    mainmenu: "Dashboard",
    menu_group: null,
    submenulabel: "Overview",
    route: "/dashboard",
  },
  {
    id: 2,
    mainmenu: "Employees",
    menu_group: "HR",
    submenulabel: "Employee List",
    route: "/employees",
  },
  {
    id: 3,
    mainmenu: "Attendance",
    menu_group: "HR",
    submenulabel: "Daily Attendance",
    route: "/attendance",
  },
];

const DUMMY_NOTIFICATION_MENUS = [
  "dashboard",
  "employees",
  "attendance",
];

// -----------------------------
// API (MOCKED)
// -----------------------------

export async function getUserSettings(): Promise<UserSettingsDTO> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(DUMMY_SETTINGS), 300);
  });
}

export async function saveUserSettings(
  payload: SaveUserSettingsPayload,
): Promise<void> {
  console.log("Mock saveUserSettings called:", payload);

  return new Promise((resolve) => {
    setTimeout(() => resolve(), 300);
  });
}

export async function listMenusByModule(
  moduleKey: string,
): Promise<SettingsMenuItem[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!moduleKey) return resolve([]);
      resolve(DUMMY_MENUS);
    }, 300);
  });
}

export async function getNotificationMenuSelections(): Promise<string[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(DUMMY_NOTIFICATION_MENUS), 300);
  });
}

export async function saveNotificationMenuSelections(
  menu_ids: string[],
): Promise<void> {
  console.log("Mock saveNotificationMenuSelections:", menu_ids);

  return new Promise((resolve) => {
    setTimeout(() => resolve(), 300);
  });
}