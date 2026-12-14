import { type ReactElement } from "react";
import type { z } from "zod";

import { stateListItemSchema } from "../api/state-list-item.schema";
import { StateRow } from "./state-row";

type StateListItem = z.infer<typeof stateListItemSchema>;

type StateListRowsProps = Readonly<{
  highlightedStates: Readonly<Record<string, StateListItem>>;
  items: readonly StateListItem[];
  onSelect: (stateName: string) => void;
  onToggleHighlight: (item: StateListItem) => void;
  selectedStateName: string | null;
}>;

/**
 * Renders one row for each unique loaded state.
 * @param props - Loaded states and row actions.
 * @returns The state list rows.
 */
export function StateListRows(props: StateListRowsProps): ReactElement {
  return (
    <ul className="flex flex-col gap-1 p-2">
      {props.items.map((item) => {
        return (
          <li key={item.state}>
            <StateRow
              isHighlighted={Object.hasOwn(props.highlightedStates, item.state)}
              isSelected={props.selectedStateName === item.state}
              onSelect={(): void => {
                props.onSelect(item.state);
              }}
              onToggleHighlight={(): void => {
                props.onToggleHighlight(item);
              }}
              stateName={item.state}
            />
          </li>
        );
      })}
    </ul>
  );
}
