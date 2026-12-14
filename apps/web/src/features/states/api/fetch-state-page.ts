import { requestJson } from "../../../shared/api/api-client";
import { statePageSchema } from "./state-page.schema";

const STATE_PAGE_SIZE = 20;

type StatePage = ReturnType<typeof statePageSchema.parse>;

async function requestPage(
  path: string,
  signal: AbortSignal | undefined,
): Promise<unknown> {
  if (signal === undefined) {
    return requestJson({ path });
  }
  return requestJson({ path, signal });
}

/**
 * Loads one validated page of states.
 * @param page - 1-based page number.
 * @param signal - Abort signal forwarded to the request.
 * @returns The validated state page.
 */
export async function fetchStatePage(
  page: number,
  signal?: AbortSignal,
): Promise<StatePage> {
  const body = await requestPage(
    `states?page=${page}&pageSize=${STATE_PAGE_SIZE}`,
    signal,
  );
  return statePageSchema.parse(body);
}
