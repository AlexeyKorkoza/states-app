import type { ReactElement } from "react";

import { Skeleton } from "../../../shared/ui/skeleton";

const SKELETON_ROW_COUNT = 5;

/**
 * Placeholder rows shown while the first county page is loading.
 * @returns The loading status for the state detail panel.
 */
export function StateDetailSkeleton(): ReactElement {
  return (
    <div
      aria-label="Loading state details"
      className="flex flex-col gap-2 p-4"
      role="status"
    >
      {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => {
        return <Skeleton className="h-8 w-full" key={index} />;
      })}
    </div>
  );
}
