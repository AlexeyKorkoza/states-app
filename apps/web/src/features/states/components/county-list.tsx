import { type ReactElement, useRef } from "react";

import { useInfiniteScrollTrigger } from "../../../shared/hooks/use-infinite-scroll-trigger";
import { Alert, AlertDescription, AlertTitle } from "../../../shared/ui/alert";
import { Button } from "../../../shared/ui/button";
import { CountyRow } from "./county-row";

type CountyListItem = Readonly<{
  name: string;
  population: number;
}>;

type CountyListProps = Readonly<{
  canLoadNextPage: boolean;
  counties: readonly CountyListItem[];
  hasNextPageError: boolean;
  isFetchingNextPage: boolean;
  onRetryNextPage: () => void;
}>;

/**
 * Independently scrolling county rows for the selected state.
 * Already loaded rows stay visible when a later page fails.
 * @param props - Flattened counties and next-page status.
 * @returns The bounded county list.
 */
export function CountyList(props: CountyListProps): ReactElement {
  const scrollRootRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useInfiniteScrollTrigger({
    isEnabled: props.canLoadNextPage,
    onIntersect(): void {
      props.onRetryNextPage();
    },
    rootRef: scrollRootRef,
  });

  return (
    <div
      className="h-72 min-h-0 flex-1 overflow-y-auto"
      data-testid="county-list-scroll"
      ref={scrollRootRef}
    >
      <div className="sticky top-0 flex items-center justify-between border-b border-teal-100 bg-teal-50 px-4 py-2 text-xs font-semibold tracking-wide text-teal-800 uppercase">
        <span>County</span>
        <span>Population</span>
      </div>
      <ul aria-label="Counties">
        {props.counties.map((county) => {
          return (
            <CountyRow
              key={county.name}
              name={county.name}
              population={county.population}
            />
          );
        })}
      </ul>
      {props.isFetchingNextPage ? (
        <p role="status">Loading more counties</p>
      ) : null}
      {props.hasNextPageError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load more counties</AlertTitle>
          <AlertDescription>
            Already loaded counties are still listed.
          </AlertDescription>
          <Button
            onClick={props.onRetryNextPage}
            type="button"
            variant="outline"
          >
            Retry next page
          </Button>
        </Alert>
      ) : null}
      {props.counties.length > 0 ? (
        <div aria-hidden="true" className="h-px" ref={sentinelRef} />
      ) : null}
    </div>
  );
}
