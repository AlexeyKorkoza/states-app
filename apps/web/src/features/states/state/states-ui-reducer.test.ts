import { describe, expect, it } from "vitest";

import { reduceStatesUi } from "./states-ui-reducer";
import type { StatesUiState } from "./states-ui-state";

const initialState: StatesUiState = {
  highlightedStates: {},
  searchText: "",
  selectedDetailUrl: null,
};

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

describe("reduceStatesUi", () => {
  it("selects a state by its detail URL", () => {
    const actual = reduceStatesUi(initialState, {
      detailUrl: maine.detail,
      type: "select",
    });

    expect(actual.selectedDetailUrl).toBe(maine.detail);
    expect(actual.highlightedStates).toEqual({});
  });

  it("toggles a highlight from either list and keeps the full state item", () => {
    const highlighted = reduceStatesUi(initialState, {
      state: maine,
      type: "toggle-highlight",
    });
    const highlightedAgain = reduceStatesUi(highlighted, {
      state: nevada,
      type: "toggle-highlight",
    });

    expect(highlighted.highlightedStates).toEqual({ [maine.detail]: maine });
    expect(highlightedAgain.highlightedStates).toEqual({
      [maine.detail]: maine,
      [nevada.detail]: nevada,
    });
  });

  it("does not mutate the previous state", () => {
    const actual = reduceStatesUi(initialState, {
      state: maine,
      type: "toggle-highlight",
    });

    expect(initialState.highlightedStates).toEqual({});
    expect(actual).not.toBe(initialState);
    expect(actual.highlightedStates).not.toBe(initialState.highlightedStates);
  });

  it("removes a highlight without clearing the current selection", () => {
    const selected = reduceStatesUi(initialState, {
      detailUrl: maine.detail,
      type: "select",
    });
    const highlighted = reduceStatesUi(selected, {
      state: maine,
      type: "toggle-highlight",
    });
    const actual = reduceStatesUi(highlighted, {
      state: maine,
      type: "toggle-highlight",
    });

    expect(actual.highlightedStates).toEqual({});
    expect(actual.selectedDetailUrl).toBe(maine.detail);
  });

  it("updates the List #2 search text", () => {
    const actual = reduceStatesUi(initialState, {
      searchText: "ne",
      type: "update-search",
    });

    expect(actual.searchText).toBe("ne");
    expect(actual.selectedDetailUrl).toBeNull();
    expect(actual.highlightedStates).toEqual({});
  });
});
