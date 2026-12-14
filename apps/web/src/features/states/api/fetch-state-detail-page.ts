import { requestJson } from "../../../shared/api/api-client";
import { stateDetailPageSchema } from "./state-detail-page.schema";

const COUNTY_PAGE_SIZE = 50;

type StateDetailPage = ReturnType<typeof stateDetailPageSchema.parse>;

function createDetailPath(stateName: string, page: number): string {
  const parameters = new URLSearchParams({
    page: String(page),
    pageSize: String(COUNTY_PAGE_SIZE),
  });

  return `state/${encodeURIComponent(stateName)}?${parameters.toString()}`;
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
 * Loads one validated county page for a state name.
 * @param stateName - State name from a state list item.
 * @param page - 1-based county page number.
 * @param signal - Abort signal forwarded to the request.
 * @returns The validated state detail page.
 */
export async function fetchStateDetailPage(
  stateName: string,
  page: number,
  signal?: AbortSignal,
): Promise<StateDetailPage> {
  const body = await requestPage(createDetailPath(stateName, page), signal);

  return stateDetailPageSchema.parse(body);
}
