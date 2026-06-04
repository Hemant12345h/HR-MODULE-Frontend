// src/views/peoplehr/organization/structure/designations/api.ts

import { http, unwrap } from "@/api/http";

export type Designation = {
  designation_id: number;
  designation_uuid: string;

  designation_code: string;
  designation_name: string;
  short_name: string;

  designation_group?: string | null;
  designation_description?: string | null;

  status: string;
};

export type DesignationCreatePayload = {
  designation_code: string;
  designation_name: string;
  short_name: string;

  designation_group?: string;
  designation_description?: string;

  status?: "active" | "inactive";
};

export type DesignationUpdatePayload =
  Partial<DesignationCreatePayload>;

export const DesignationAPI = {
  list: async (): Promise<Designation[]> => {
    const res = await http.get("/peoplehr/designations");
    return unwrap<Designation[]>(res);
  },

  create: async (
    payload: DesignationCreatePayload
  ): Promise<void> => {
    const res = await http.post(
      "/peoplehr/designations",
      payload
    );
    return unwrap<void>(res);
  },

  update: async (
    id: number,
    payload: DesignationUpdatePayload
  ): Promise<void> => {
    const res = await http.put(
      `/peoplehr/designations/${id}`,
      payload
    );
    return unwrap<void>(res);
  },

  remove: async (id: number): Promise<void> => {
    const res = await http.delete(
      `/peoplehr/designations/${id}`
    );
    return unwrap<void>(res);
  },
};