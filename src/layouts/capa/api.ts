// src/layouts/tasks/tasks.api.ts

import { reactHttp, unwrapNode, nodeApiErrMsg } from "@/api/reactAPI";
import type { CapaListResp } from "./types";

const CA_API = "/ca";

export async function getMyCapaTasks(): Promise<CapaListResp> {
  try {
    const res = await reactHttp.get(CA_API, {
      params: { my: "1", limit: 100 },
    });
    return unwrapNode<CapaListResp>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function addCapaComment(
  caUuid: string,
  commentText: string,
): Promise<any> {
  try {
    const res = await reactHttp.post(`${CA_API}/${caUuid}/logs`, {
      comment_text: commentText,
    });
    return unwrapNode<any>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}

export async function changeCapaStatus(
  caUuid: string,
  status: "IN_PROGRESS" | "REQUESTED_CLOSURE",
  commentText: string,
): Promise<any> {
  try {
    const res = await reactHttp.post(`${CA_API}/${caUuid}/status`, {
      status,
      comment_text: commentText,
    });
    return unwrapNode<any>(res as any);
  } catch (e) {
    throw new Error(nodeApiErrMsg(e));
  }
}