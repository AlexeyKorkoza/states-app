import { type ReactElement } from "react";

import { Badge } from "../../../shared/ui/badge";
import { cn } from "../../../shared/utils";
import { useExclusiveClick } from "../hooks/use-exclusive-click";

type StateRowProps = Readonly<{
  isHighlighted: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onToggleHighlight: () => void;
  stateName: string;
}>;

/**
 * One interactive state row shared by both lists.
 * @param props - Row label, status, and actions.
 * @returns A button that selects and highlights a state.
 */
export function StateRow(props: StateRowProps): ReactElement {
  const bindings = useExclusiveClick({
    onSelect: props.onSelect,
    onToggleHighlight: props.onToggleHighlight,
  });

  return (
    <button
      aria-pressed={props.isHighlighted}
      aria-selected={props.isSelected}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        props.isSelected && "bg-muted",
      )}
      onClick={bindings.onClick}
      onKeyDown={(event): void => {
        bindings.onKeyDown(event);
      }}
      type="button"
    >
      <span>{props.stateName}</span>
      {props.isHighlighted ? (
        <Badge variant="secondary">Highlighted</Badge>
      ) : null}
    </button>
  );
}
