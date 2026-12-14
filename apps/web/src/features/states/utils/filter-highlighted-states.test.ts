import { describe, expect, it } from "vitest";

import { filterHighlightedStates } from "./filter-highlighted-states";

const maine = {
  counties: 16,
  detail: "http://localhost:3000/api/state/Maine",
  population: 1362359,
  state: "Maine",
} as const;

const nevada = {
  counties: 17,
  detail: "http://localhost:3000/api/state/Nevada",
  population: 3104614,
  state: "Nevada",
} as const;

const texas = {
  counties: 254,
  detail: "http://localhost:3000/api/state/Texas",
  population: 29145505,
  state: "Texas",
} as const;

const highlightedStates = [texas, nevada, maine];

describe("filterHighlightedStates", () => {
  it("returns every highlighted state in alphabetical order for an empty search", () => {
    expect(filterHighlightedStates(highlightedStates, "")).toEqual([
      maine,
      nevada,
      texas,
    ]);
  });

  it("treats surrounding whitespace as an empty search", () => {
    expect(filterHighlightedStates(highlightedStates, "   ")).toEqual([
      maine,
      nevada,
      texas,
    ]);
  });

  it("matches case differences", () => {
    expect(filterHighlightedStates(highlightedStates, "mAiNe")).toEqual([
      maine,
    ]);
  });

  it("matches a substring in the middle of the name", () => {
    expect(filterHighlightedStates(highlightedStates, "vad")).toEqual([nevada]);
  });

  it("matches Maine and Nevada for ne", () => {
    expect(filterHighlightedStates(highlightedStates, "  ne  ")).toEqual([
      maine,
      nevada,
    ]);
  });

  it("returns no states when nothing matches", () => {
    expect(filterHighlightedStates(highlightedStates, "zzz")).toEqual([]);
  });
});
