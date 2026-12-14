import type { ReactElement } from "react";
import type { z } from "zod";

import { countyListItemSchema } from "../api/county-list-item.schema";
import { stateDetailPageSchema } from "../api/state-detail-page.schema";
import { CountyList } from "./county-list";
import { StateDetailLoadError } from "./state-detail-load-error";
import { StateDetailPrompt } from "./state-detail-prompt";
import { StateDetailSkeleton } from "./state-detail-skeleton";
import { StateSummary } from "./state-summary";

type CountyListItem = z.infer<typeof countyListItemSchema>;
type StateDetailPage = z.infer<typeof stateDetailPageSchema>;

type StateDetailContentProps = Readonly<{
  canLoadNextPage: boolean;
  counties: readonly CountyListItem[];
  errorMessage: string;
  hasNextPageError: boolean;
  isFetchingNextPage: boolean;
  isPending: boolean;
  onRetry: () => void;
  onRetryNextPage: () => void;
  selectedDetailUrl: string | null;
  summary: StateDetailPage | undefined;
}>;

/**
 * Chooses the prompt, skeleton, error, or loaded detail for the selected state.
 * @param props - Selection, query status, and loaded county pages.
 * @returns The current body of the state detail panel.
 */
export function StateDetailContent(
  props: StateDetailContentProps,
): ReactElement {
  if (props.selectedDetailUrl === null) {
    return <StateDetailPrompt />;
  }
  if (props.isPending) {
    return <StateDetailSkeleton />;
  }
  if (props.summary === undefined) {
    return (
      <StateDetailLoadError
        message={props.errorMessage}
        onRetry={props.onRetry}
      />
    );
  }

  return (
    <>
      <StateSummary
        countyCount={props.summary.counties}
        countyPopulation={props.summary.countyPopulation}
        population={props.summary.population}
        populationMatch={props.summary.populationMatch}
        stateName={props.summary.state}
      />
      <CountyList
        canLoadNextPage={props.canLoadNextPage}
        counties={props.counties}
        hasNextPageError={props.hasNextPageError}
        isFetchingNextPage={props.isFetchingNextPage}
        onRetryNextPage={props.onRetryNextPage}
      />
    </>
  );
}
