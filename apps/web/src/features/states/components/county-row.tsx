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
    <li className="flex items-center justify-between gap-3 px-4 py-2">
      <span>{props.name}</span>
      <span>{formatPopulation(props.population)}</span>
    </li>
  );
}
