import { useEffect, useRef } from "react";

export const EXCLUSIVE_CLICK_DELAY_MS = 250;

type UseExclusiveClickParams = Readonly<{
  onSelect: () => void;
  onToggleHighlight: () => void;
}>;

type ExclusiveClickKeyEvent = Readonly<{
  key: string;
  preventDefault: () => void;
}>;

type ExclusiveClickBindings = Readonly<{
  onClick: () => void;
  onKeyDown: (event: ExclusiveClickKeyEvent) => void;
}>;

/**
 * Separates a delayed single click from a second click that toggles highlight.
 * Enter selects immediately and Space toggles highlight immediately.
 * @param params - Selection and highlight callbacks.
 * @returns Click and keyboard bindings for one state row.
 */
export function useExclusiveClick(
  params: UseExclusiveClickParams,
): ExclusiveClickBindings {
  const paramsRef = useRef(params);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function clearPendingSelection(): void {
    if (timerRef.current === null) {
      return;
    }
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }

  function onClick(): void {
    if (timerRef.current !== null) {
      clearPendingSelection();
      paramsRef.current.onToggleHighlight();

      return;
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      paramsRef.current.onSelect();
    }, EXCLUSIVE_CLICK_DELAY_MS);
  }

  function onKeyDown(event: ExclusiveClickKeyEvent): void {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    clearPendingSelection();
    if (event.key === "Enter") {
      paramsRef.current.onSelect();

      return;
    }
    paramsRef.current.onToggleHighlight();
  }

  return { onClick, onKeyDown };
}
