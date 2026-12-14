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
      className="sticky top-0 z-10 border-b border-teal-100 bg-teal-50 p-4"
      data-testid="state-summary"
    >
      <h2 className="text-2xl font-semibold text-teal-950">
        {props.stateName}
      </h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <p className="rounded-lg border border-teal-100 bg-white px-3 py-2 text-sm text-slate-600">
          State population{" "}
          <span className="mt-1 block text-base font-semibold text-slate-950">
            {formatPopulation(props.population)}
          </span>
        </p>
        <p className="rounded-lg border border-teal-100 bg-white px-3 py-2 text-sm text-slate-600">
          Counties{" "}
          <span className="mt-1 block text-base font-semibold text-slate-950">
            {formatPopulation(props.countyCount)}
          </span>
        </p>
        <p className="rounded-lg border border-teal-100 bg-white px-3 py-2 text-sm text-slate-600">
          County population{" "}
          <span className="mt-1 block text-base font-semibold text-slate-950">
            {formatPopulation(props.countyPopulation)}
          </span>
        </p>
      </div>
      <div className="mt-3">
        <PopulationMatchStatus isMatch={props.populationMatch} />
      </div>
    </div>
  );
}
