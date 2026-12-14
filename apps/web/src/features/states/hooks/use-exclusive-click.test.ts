import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  EXCLUSIVE_CLICK_DELAY_MS,
  useExclusiveClick,
} from "./use-exclusive-click";

type ExclusiveClickParams = Readonly<{
  onSelect: () => void;
  onToggleHighlight: () => void;
}>;

function renderExclusiveClick(params: ExclusiveClickParams): {
  rerender: (next: ExclusiveClickParams) => void;
  result: { current: ReturnType<typeof useExclusiveClick> };
  unmount: () => void;
} {
  const rendered = renderHook(
    (props: ExclusiveClickParams) => {
      return useExclusiveClick(props);
    },
    { initialProps: params },
  );

  return {
    rerender: rendered.rerender,
    result: rendered.result,
    unmount: rendered.unmount,
  };
}

describe("useExclusiveClick", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("selects after one click once the delay elapses", () => {
    const onSelect = vi.fn();
    const onToggleHighlight = vi.fn();
    const { result } = renderExclusiveClick({ onSelect, onToggleHighlight });

    act(() => {
      result.current.onClick();
    });
    expect(onSelect).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(EXCLUSIVE_CLICK_DELAY_MS);
    });

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onToggleHighlight).not.toHaveBeenCalled();
  });

  it("cancels selection and toggles highlight once when a second click arrives in time", () => {
    const onSelect = vi.fn();
    const onToggleHighlight = vi.fn();
    const { result } = renderExclusiveClick({ onSelect, onToggleHighlight });

    act(() => {
      result.current.onClick();
      vi.advanceTimersByTime(EXCLUSIVE_CLICK_DELAY_MS - 1);
      result.current.onClick();
      vi.advanceTimersByTime(EXCLUSIVE_CLICK_DELAY_MS);
    });

    expect(onSelect).not.toHaveBeenCalled();
    expect(onToggleHighlight).toHaveBeenCalledOnce();
  });

  it("uses the latest callbacks when the timer fires", () => {
    const firstSelect = vi.fn();
    const secondSelect = vi.fn();
    const onToggleHighlight = vi.fn();
    const { rerender, result } = renderExclusiveClick({
      onSelect: firstSelect,
      onToggleHighlight,
    });

    act(() => {
      result.current.onClick();
    });
    rerender({ onSelect: secondSelect, onToggleHighlight });
    act(() => {
      vi.advanceTimersByTime(EXCLUSIVE_CLICK_DELAY_MS);
    });

    expect(firstSelect).not.toHaveBeenCalled();
    expect(secondSelect).toHaveBeenCalledOnce();
  });

  it("clears a pending selection on unmount", () => {
    const onSelect = vi.fn();
    const { result, unmount } = renderExclusiveClick({
      onSelect,
      onToggleHighlight: vi.fn(),
    });

    act(() => {
      result.current.onClick();
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(EXCLUSIVE_CLICK_DELAY_MS);
    });

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("selects and toggles immediately from the keyboard", () => {
    const onSelect = vi.fn();
    const onToggleHighlight = vi.fn();
    const preventDefault = vi.fn();
    const { result } = renderExclusiveClick({ onSelect, onToggleHighlight });

    act(() => {
      result.current.onClick();
      result.current.onKeyDown({ key: "Enter", preventDefault });
    });

    expect(preventDefault).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledOnce();

    act(() => {
      vi.advanceTimersByTime(EXCLUSIVE_CLICK_DELAY_MS);
      result.current.onKeyDown({ key: " ", preventDefault });
    });

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onToggleHighlight).toHaveBeenCalledOnce();
  });
});
