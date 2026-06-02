// // erp-frontend\src\views\org\org-structure\companystructure\org.api.ts

// "use client";

// import type {
//   OrgOrganisationUI,
//   OrgBusinessUnitUI,
//   OrgUnitUI,
//   OrgCostCenterUI,
//   OrgCostCenterAssignUI,
// } from "./org.types";

// import { http, unwrap, apiErrMsg } from "@/api/http";
// import type { AxiosRequestConfig, AxiosResponse } from "axios";

// /* =========================================================
//    API CLIENT (axios + unwrap + logging)
// ========================================================= */

// function isApiDebugOn() {
//   try {
//     return localStorage.getItem("DEBUG_API") === "1";
//   } catch {
//     return false;
//   }
// }

// function safePayloadPreview(body: any) {
//   if (!body) return undefined;
//   if (typeof body === "string") {
//     try {
//       const obj = JSON.parse(body);
//       return { keys: Object.keys(obj), size: body.length };
//     } catch {
//       return { size: body.length };
//     }
//   }
//   if (typeof body === "object") return { keys: Object.keys(body) };
//   return { type: typeof body };
// }

// const API_PREFIX = "/org";

// let interceptorsAttached = false;

// function attachInterceptorsOnce() {
//   if (interceptorsAttached) return;
//   interceptorsAttached = true;

//   http.interceptors.request.use((config) => {
//     if (!isApiDebugOn()) return config;

//     const method = (config.method || "GET").toUpperCase();
//     const url = `${config.baseURL || ""}${config.url || ""}`;
//     console.groupCollapsed(`[ORG API] ${method} ${url}`);
//     console.log("request", {
//       method,
//       url,
//       params: config.params,
//       headers: config.headers,
//       body: safePayloadPreview(config.data),
//     });

//     (config as any)._t0 = performance.now();
//     return config;
//   });

//   http.interceptors.response.use(
//     (res) => {
//       if (!isApiDebugOn()) return res;

//       const t0 = (res.config as any)._t0 as number | undefined;
//       const ms = t0 ? Math.round(performance.now() - t0) : undefined;
//       const url = `${res.config.baseURL || ""}${res.config.url || ""}`;

//       console.log("response", {
//         status: res.status,
//         ms,
//         contentType: res.headers?.["content-type"],
//         dataPreview:
//           typeof res.data === "string"
//             ? res.data.slice(0, 400)
//             : JSON.stringify(res.data).slice(0, 400),
//       });
//       console.groupEnd();
//       return res;
//     },
//     (err) => {
//       if (!isApiDebugOn()) throw err;

//       const res = err?.response as AxiosResponse | undefined;
//       const cfg = err?.config as any;
//       const method = (cfg?.method || "GET").toUpperCase();
//       const url = `${cfg?.baseURL || ""}${cfg?.url || ""}`;
//       const t0 = cfg?._t0 as number | undefined;
//       const ms = t0 ? Math.round(performance.now() - t0) : undefined;

//       console.error(`[ORG API] FAIL ${method} ${url}`, {
//         status: res?.status,
//         ms,
//         dataPreview: res?.data ? JSON.stringify(res.data).slice(0, 800) : undefined,
//       });

//       try {
//         console.groupEnd();
//       } catch {}

//       throw err;
//     }
//   );
// }

// async function get<T>(url: string, config?: AxiosRequestConfig) {
//   attachInterceptorsOnce();
//   try {
//     const res = await http.get(url, config);
//     return unwrap<T>(res as any);
//   } catch (e) {
//     throw new Error(apiErrMsg(e));
//   }
// }

// async function post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
//   attachInterceptorsOnce();
//   try {
//     const res = await http.post(url, data, config);
//     return unwrap<T>(res as any);
//   } catch (e) {
//     throw new Error(apiErrMsg(e));
//   }
// }

// async function put<T>(url: string, data?: any, config?: AxiosRequestConfig) {
//   attachInterceptorsOnce();
//   try {
//     const res = await http.put(url, data, config);
//     return unwrap<T>(res as any);
//   } catch (e) {
//     throw new Error(apiErrMsg(e));
//   }
// }

// async function del<T>(url: string, config?: AxiosRequestConfig) {
//   attachInterceptorsOnce();
//   try {
//     const res = await http.delete(url, config);
//     return unwrap<T>(res as any);
//   } catch (e) {
//     throw new Error(apiErrMsg(e));
//   }
// }

// /* =========================================================
//    ENDPOINTS
// ========================================================= */

// export const orgApi = {
//   /* ---------------- ORGANISATION ---------------- */

//   getOrganisation(): Promise<OrgOrganisationUI> {
//     return get<OrgOrganisationUI>(`${API_PREFIX}/organisations/me`);
//   },

//   updateOrganisation(patch: FormData): Promise<OrgOrganisationUI> {
//     return put<OrgOrganisationUI>(`${API_PREFIX}/organisations/me`, patch);
//   },

//   /* ---------------- BUSINESS UNITS ---------------- */

//   listBusinessUnits(): Promise<OrgBusinessUnitUI[]> {
//     return get<OrgBusinessUnitUI[]>(`${API_PREFIX}/business-units`);
//   },

//   getBusinessUnit(buId: string): Promise<OrgBusinessUnitUI | null> {
//     return get<OrgBusinessUnitUI | null>(
//       `${API_PREFIX}/business-units/${encodeURIComponent(buId)}`
//     );
//   },

//   upsertBusinessUnit(buId: string | undefined, fd: FormData): Promise<OrgBusinessUnitUI> {
//     const isNew = !buId;
//     const url = `${API_PREFIX}/business-units${isNew ? "" : `/${encodeURIComponent(buId)}`}`;

//     // ✅ IMPORTANT: clear any forced JSON content-type
//     const config: AxiosRequestConfig = {
//       headers: { "Content-Type": undefined as any },
//     };

//     return (isNew ? post : put)<OrgBusinessUnitUI>(url, fd, config);
//   },

//   deleteBusinessUnit(buId: string): Promise<void> {
//     return del<void>(`${API_PREFIX}/business-units/${encodeURIComponent(buId)}`);
//   },

//   /* ---------------- UNITS ---------------- */

//   listUnits(filter?: { branchId?: string | null }): Promise<OrgUnitUI[]> {
//     const params = filter?.branchId ? { branchId: filter.branchId } : undefined;
//     return get<OrgUnitUI[]>(`${API_PREFIX}/units`, { params });
//   },

//   /* ---------------- COST CENTERS ---------------- */

//   listCostCenters(): Promise<OrgCostCenterUI[]> {
//     return get<OrgCostCenterUI[]>(`${API_PREFIX}/cost-centers`);
//   },

//   getCostCenter(costCenterId: string): Promise<OrgCostCenterUI | null> {
//     return get<OrgCostCenterUI | null>(
//       `${API_PREFIX}/cost-centers/${encodeURIComponent(costCenterId)}`
//     );
//   },

//   upsertCostCenter(payload: Partial<OrgCostCenterUI>): Promise<OrgCostCenterUI> {
//     const isNew = !payload.costCenterId;
//     const url = `${API_PREFIX}/cost-centers${
//       isNew ? "" : `/${encodeURIComponent(payload.costCenterId!)}`
//     }`;
//     return (isNew ? post : put)<OrgCostCenterUI>(url, payload);
//   },

//   deleteCostCenter(costCenterId: string): Promise<void> {
//     return del<void>(`${API_PREFIX}/cost-centers/${encodeURIComponent(costCenterId)}`);
//   },

//   /* ---------------- COST CENTER ASSIGNMENTS ---------------- */

//   listCostCenterAssignments(filter?: { costCenterId?: string | null }): Promise<OrgCostCenterAssignUI[]> {
//     const params = filter?.costCenterId ? { costCenterId: filter.costCenterId } : undefined;
//     return get<OrgCostCenterAssignUI[]>(`${API_PREFIX}/cost-center-assignments`, { params });
//   },

//   upsertCostCenterAssignment(payload: Partial<OrgCostCenterAssignUI>): Promise<OrgCostCenterAssignUI> {
//     const isNew = !payload.assignmentId;
//     const url = `${API_PREFIX}/cost-center-assignments${
//       isNew ? "" : `/${encodeURIComponent(payload.assignmentId!)}`
//     }`;
//     return (isNew ? post : put)<OrgCostCenterAssignUI>(url, payload);
//   },

//   deleteCostCenterAssignment(assignmentId: string): Promise<void> {
//     return del<void>(`${API_PREFIX}/cost-center-assignments/${encodeURIComponent(assignmentId)}`);
//   },
// };
