import { describe, expect, it } from "vitest";

import { formatPopulation } from "./format-population";

const runtimeFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 0,
});

describe("formatPopulation", () => {
  it("formats zero with the runtime locale", () => {
    expect(formatPopulation(0)).toBe(runtimeFormatter.format(0));
  });

  it("groups a large population with the runtime locale", () => {
    const population = 5_024_279;

    expect(formatPopulation(population)).toBe(
      runtimeFormatter.format(population),
    );
  });
});
