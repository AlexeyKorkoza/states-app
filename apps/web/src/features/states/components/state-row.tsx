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
        "flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 text-left text-sm outline-none transition-colors hover:border-slate-200 hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-sky-300",
        props.isHighlighted &&
          !props.isSelected &&
          "border-amber-200 bg-amber-50",
        props.isSelected &&
          "border-sky-300 bg-sky-100 font-medium text-sky-950",
      )}
      onClick={bindings.onClick}
      onKeyDown={(event): void => {
        bindings.onKeyDown(event);
      }}
      type="button"
    >
      <span>{props.stateName}</span>
      {props.isHighlighted ? (
        <Badge
          className="border-amber-300 bg-amber-100 text-amber-950"
          variant="outline"
        >
          Highlighted
        </Badge>
      ) : null}
    </button>
  );
}
