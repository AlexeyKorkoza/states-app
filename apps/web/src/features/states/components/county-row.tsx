import type { ReactElement } from "react";

import { formatPopulation } from "../../../shared/utils/format-population";

type CountyRowProps = Readonly<{
  name: string;
  population: number;
}>;

/**
 * One county name and its recorded population.
 * @param props - County fields from a detail page.
 * @returns The county row.
 */
export function CountyRow(props: CountyRowProps): ReactElement {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 last:border-b-0">
      <span className="font-medium text-slate-800">{props.name}</span>
      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-sm font-medium text-slate-700 tabular-nums">
        {formatPopulation(props.population)}
      </span>
    </li>
  );
}
