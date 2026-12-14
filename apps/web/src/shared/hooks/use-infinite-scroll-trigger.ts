import { type RefObject, useEffect, useRef } from "react";

type UseInfiniteScrollTriggerParams = Readonly<{
  isEnabled: boolean;
  onIntersect: () => void;
  rootRef: RefObject<Element | null>;
}>;

/**
 * Calls `onIntersect` when a sentinel inside the scroll root becomes visible.
 * @param params - Scroll root, enabled flag, and next-page callback.
 * @returns A ref for the sentinel element at the end of the list.
 */
export function useInfiniteScrollTrigger(
  params: UseInfiniteScrollTriggerParams,
): RefObject<HTMLDivElement | null> {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onIntersectRef = useRef(params.onIntersect);
  const { isEnabled, onIntersect, rootRef } = params;
  useEffect(() => {
    onIntersectRef.current = onIntersect;
  }, [onIntersect]);

  useEffect(() => {
    const root = rootRef.current;
    const sentinel = sentinelRef.current;
    if (!isEnabled || root === null || sentinel === null) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => {
          return entry.isIntersecting;
        });
        if (!isVisible) {
          return;
        }
        onIntersectRef.current();
      },
      { root },
    );
    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [isEnabled, rootRef]);

  return sentinelRef;
}
