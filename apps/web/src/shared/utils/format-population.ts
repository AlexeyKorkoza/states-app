const populationFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 0,
});

/**
 * Formats a population with the runtime locale and no fractional digits.
 * @param population - Non-negative population count.
 * @returns The locale-grouped population text.
 */
export function formatPopulation(population: number): string {
  return populationFormatter.format(population);
}
