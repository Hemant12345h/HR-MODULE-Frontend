// src/views/peoplehr/organization/structure/designations/types.ts

import type { Designation } from "./api";

export type DesignationAction =
  | "new"
  | "edit"
  | "view";

export type DesignationRow = {
  designation_id: number;
  designation_uuid?: string;

  designation_code: string;
  designation_name: string;
  short_name: string;

  designation_group?: string | null;
  designation_description?: string | null;

  status?: "active" | "inactive";
};

export const normalizeDesignation = (
  d: Designation
): DesignationRow => {
  return {
    designation_id: d.designation_id,
    designation_uuid: d.designation_uuid,

    designation_code: d.designation_code,
    designation_name: d.designation_name,
    short_name: d.short_name,

    designation_group: d.designation_group,
    designation_description:
      d.designation_description,

    status:
      d.status === "active" ||
      d.status === "inactive"
        ? d.status
        : undefined,
  };
};