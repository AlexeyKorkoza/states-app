import { Check, X } from "lucide-react";
import type { ReactElement } from "react";

type PopulationMatchStatusProps = Readonly<{
  isMatch: boolean;
}>;

/**
 * Shows whether the recorded state population equals the county total.
 * Text, an icon, and color are all present so the status is not color-only.
 * @param props - Match flag from the state detail response.
 * @returns The match or mismatch status.
 */
export function PopulationMatchStatus(
  props: PopulationMatchStatusProps,
): ReactElement {
  const label = props.isMatch
    ? "Populations match"
    : "Populations do not match";
  const StatusIcon = props.isMatch ? Check : X;
  const colorClass = props.isMatch
    ? "w-fit rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700"
    : "w-fit rounded-full border border-red-200 bg-red-50 px-3 py-1 text-destructive";

  return (
    <p
      aria-label={label}
      className={`flex items-center gap-2 ${colorClass}`}
      role="status"
    >
      <StatusIcon aria-hidden="true" />
      {label}
    </p>
  );
}
