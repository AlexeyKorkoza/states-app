import { type ReactElement } from "react";

import { Skeleton } from "../../../shared/ui/skeleton";

const SKELETON_ROW_COUNT = 5;

/**
 * Placeholder rows shown while the first state page is loading.
 * @returns The loading status for State List #1.
 */
export function StateListSkeleton(): ReactElement {
  return (
    <div
      aria-label="Loading states"
      className="flex flex-col gap-2 p-2"
      role="status"
    >
      {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => {
        return <Skeleton className="h-8 w-full" key={index} />;
      })}
    </div>
  );
}
