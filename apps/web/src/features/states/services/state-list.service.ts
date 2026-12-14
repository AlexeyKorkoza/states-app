import type { z } from "zod";

import { stateListItemSchema } from "../api/state-list-item.schema";
import { statePageSchema } from "../api/state-page.schema";

type StateListItem = z.infer<typeof stateListItemSchema>;
type StatePage = z.infer<typeof statePageSchema>;

const FALLBACK_ERROR_MESSAGE = "Something went wrong while loading states.";

type CanLoadNextPageInput = Readonly<{
  hasNextPage: boolean;
  isFetchNextPageError: boolean;
  isFetchingNextPage: boolean;
}>;

/**
 * Pure operations for the paginated state list.
 */
export class StateListService {
  /**
   * Flattens loaded pages and keeps the first row for each detail URL.
   * @param pages - Pages already returned by the infinite query.
   * @returns Unique state rows in first-seen order.
   */
  public flattenPages(pages: readonly StatePage[]): StateListItem[] {
    const statesByDetail = new Map<string, StateListItem>();
    for (const page of pages) {
      for (const item of page.items) {
        if (!statesByDetail.has(item.detail)) {
          statesByDetail.set(item.detail, item);
        }
      }
    }

    return [...statesByDetail.values()];
  }

  /**
   * Reads a user-facing message from a failed list query.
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
   * Reports whether the scroll sentinel should request another page.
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
