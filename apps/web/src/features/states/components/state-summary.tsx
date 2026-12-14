import type { ReactElement } from "react";

import { formatPopulation } from "../../../shared/utils/format-population";
import { PopulationMatchStatus } from "./population-match-status";

type StateSummaryProps = Readonly<{
  countyCount: number;
  countyPopulation: number;
  population: number;
  populationMatch: boolean;
  stateName: string;
}>;

/**
 * Sticky summary of one state's recorded population and county totals.
 * @param props - Whole-state figures from the detail response.
 * @returns The state name, populations, county count, and match status.
 */
export function StateSummary(props: StateSummaryProps): ReactElement {
  return (
    <div
      className="sticky top-0 z-10 bg-background p-4"
      data-testid="state-summary"
    >
      <h2 className="text-xl font-semibold">{props.stateName}</h2>
      <p>State population {formatPopulation(props.population)}</p>
      <p>Counties {formatPopulation(props.countyCount)}</p>
      <p>County population {formatPopulation(props.countyPopulation)}</p>
      <PopulationMatchStatus isMatch={props.populationMatch} />
    </div>
  );
}
