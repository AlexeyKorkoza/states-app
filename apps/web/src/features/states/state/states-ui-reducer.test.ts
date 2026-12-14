import { describe, expect, it } from "vitest";

import { reduceStatesUi } from "./states-ui-reducer";
import type { StatesUiState } from "./states-ui-state";

const initialState: StatesUiState = {
  highlightedStates: {},
  searchText: "",
  selectedStateName: null,
};

const maine = {
  counties: 16,
  population: 1362359,
  state: "Maine",
} as const;

const nevada = {
  counties: 17,
  population: 3104614,
  state: "Nevada",
} as const;

describe("reduceStatesUi", () => {
  it("selects a state by its name", () => {
    const actual = reduceStatesUi(initialState, {
      stateName: maine.state,
      type: "select",
    });

    expect(actual.selectedStateName).toBe(maine.state);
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

    expect(highlighted.highlightedStates).toEqual({ [maine.state]: maine });
    expect(highlightedAgain.highlightedStates).toEqual({
      [maine.state]: maine,
      [nevada.state]: nevada,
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
      stateName: maine.state,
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
    expect(actual.selectedStateName).toBe(maine.state);
  });

  it("updates the List #2 search text", () => {
    const actual = reduceStatesUi(initialState, {
      searchText: "ne",
      type: "update-search",
    });

    expect(actual.searchText).toBe("ne");
    expect(actual.selectedStateName).toBeNull();
    expect(actual.highlightedStates).toEqual({});
  });
});
