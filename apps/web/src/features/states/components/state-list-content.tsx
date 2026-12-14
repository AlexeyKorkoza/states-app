import { type ReactElement } from "react";
import type { z } from "zod";

import { stateListItemSchema } from "../api/state-list-item.schema";
import { StateListEmpty } from "./state-list-empty";
import { StateListLoadError } from "./state-list-load-error";
import { StateListNextPageStatus } from "./state-list-next-page-status";
import { StateListRows } from "./state-list-rows";
import { StateListSkeleton } from "./state-list-skeleton";

type StateListItem = z.infer<typeof stateListItemSchema>;

type StateListContentProps = Readonly<{
  errorMessage: string;
  hasNextPageError: boolean;
  highlightedStates: Readonly<Record<string, StateListItem>>;
  isError: boolean;
  isFetchingNextPage: boolean;
  isPending: boolean;
  items: readonly StateListItem[];
  onRetry: () => void;
  onRetryNextPage: () => void;
  onSelect: (detailUrl: string) => void;
  onToggleHighlight: (item: StateListItem) => void;
  selectedDetailUrl: string | null;
}>;

/**
 * Chooses the skeleton, error, empty state, or loaded rows for State List #1.
 * @param props - Query status, loaded rows, and row actions.
 * @returns The current body of State List #1.
 */
export function StateListContent(props: StateListContentProps): ReactElement {
  if (props.isPending) {
    return <StateListSkeleton />;
  }
  if (props.isError && props.items.length === 0) {
    return (
      <StateListLoadError
        message={props.errorMessage}
        onRetry={props.onRetry}
      />
    );
  }
  if (props.items.length === 0) {
    return <StateListEmpty />;
  }

  return (
    <>
      <StateListRows
        highlightedStates={props.highlightedStates}
        items={props.items}
        onSelect={props.onSelect}
        onToggleHighlight={props.onToggleHighlight}
        selectedDetailUrl={props.selectedDetailUrl}
      />
      <StateListNextPageStatus
        hasError={props.hasNextPageError}
        isLoading={props.isFetchingNextPage}
        onRetry={props.onRetryNextPage}
      />
    </>
  );
}
