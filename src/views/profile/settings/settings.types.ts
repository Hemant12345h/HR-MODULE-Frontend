// src/views/profile/settings/settings.types.ts

export type MenuLayoutMode = "left" | "top";
export type ThemeMode = "light" | "dark" | "ocean" | "sunset" | "emerald";

export type UserSettingKVRow = {
  scope: string;
  key: string;
  value_json: any;
};

export type UserSettingsDTO = {
  rows: UserSettingKVRow[];
};

export type SaveUserSettingsPayload = {
  rows: UserSettingKVRow[];
};

export type SettingsModuleOption = {
  key: string;
  label: string;
};

export type SettingsMenuItem = {
  id: number | string;
  mainmenu: string;
  menu_group: string | null;
  submenulabel: string;
  route: string;
};

export type LandingRouteOption = {
  menu_id: string;
  label: string;
  mainmenu: string;
  menu_group: string;
  submenulabel: string;
  route: string;
};

export type GeneralSettingsValues = {
  menuLayout: MenuLayoutMode;
  theme: ThemeMode;
  landingModule: string;
  landingMenuId: string;
};

export type NotificationMenuSelectionDTO = {
  menu_ids: string[];
};