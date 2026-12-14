import { requestJson } from "../../../shared/api/api-client";
import { stateDetailPageSchema } from "./state-detail-page.schema";

const COUNTY_PAGE_SIZE = 50;

type StateDetailPage = ReturnType<typeof stateDetailPageSchema.parse>;

function createDetailPath(detailUrl: string, page: number): string {
  const url = new URL(detailUrl);
  url.searchParams.set("page", String(page));
  url.searchParams.set("pageSize", String(COUNTY_PAGE_SIZE));
  return url.href;
}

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
 * Loads one validated county page from the detail URL returned by the API.
 * @param detailUrl - Absolute detail URL from a state list item.
 * @param page - 1-based county page number.
 * @param signal - Abort signal forwarded to the request.
 * @returns The validated state detail page.
 */
export async function fetchStateDetailPage(
  detailUrl: string,
  page: number,
  signal?: AbortSignal,
): Promise<StateDetailPage> {
  const body = await requestPage(createDetailPath(detailUrl, page), signal);
  return stateDetailPageSchema.parse(body);
}
