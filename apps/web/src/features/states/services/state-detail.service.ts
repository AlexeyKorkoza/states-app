import type { z } from "zod";

import { countyListItemSchema } from "../api/county-list-item.schema";
import { stateDetailPageSchema } from "../api/state-detail-page.schema";

type CountyListItem = z.infer<typeof countyListItemSchema>;
type StateDetailPage = z.infer<typeof stateDetailPageSchema>;

const FALLBACK_ERROR_MESSAGE =
  "Something went wrong while loading state details.";

type CanLoadNextPageInput = Readonly<{
  hasNextPage: boolean;
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
}>;

/**
 * Pure operations for the paginated state detail panel.
 */
export class StateDetailService {
  /**
   * Flattens loaded county pages and keeps the first row for each county name.
   * @param pages - Pages already returned by the detail query.
   * @returns Unique county rows in first-seen order.
   */
  public flattenPages(pages: readonly StateDetailPage[]): CountyListItem[] {
    const countiesByName = new Map<string, CountyListItem>();
    for (const page of pages) {
      for (const county of page.items) {
        if (!countiesByName.has(county.name)) {
          countiesByName.set(county.name, county);
        }
      }
    }

    return [...countiesByName.values()];
  }

  /**
   * Reads a user-facing message from a failed detail query.
   * @param error - Error stored by the query, when one exists.
   * @returns The error message, or a fallback when it is missing.
   */
  public readErrorMessage(error: unknown): string {
    if (error instanceof Error && error.message.length > 0) {
      return error.message;
    }

    return FALLBACK_ERROR_MESSAGE;
  }

  /**
   * Reports whether the scroll sentinel should request another county page.
   * @param input - Next-page flags from the infinite query.
   * @returns True when another page can be requested.
   */
  public canLoadNextPage(input: CanLoadNextPageInput): boolean {
    return (
      input.hasNextPage &&
      !input.isFetchingNextPage &&
      !input.isFetchNextPageError
    );
  }
}
