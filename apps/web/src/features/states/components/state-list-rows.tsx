import { type ReactElement } from "react";
import type { z } from "zod";

import { stateListItemSchema } from "../api/state-list-item.schema";
import { StateRow } from "./state-row";

type StateListItem = z.infer<typeof stateListItemSchema>;

type StateListRowsProps = Readonly<{
  highlightedStates: Readonly<Record<string, StateListItem>>;
  items: readonly StateListItem[];
  onSelect: (detailUrl: string) => void;
  onToggleHighlight: (item: StateListItem) => void;
  selectedDetailUrl: string | null;
}>;

/**
 * Renders one row for each unique loaded state.
 * @param props - Loaded states and row actions.
 * @returns The state list rows.
 */
export function StateListRows(props: StateListRowsProps): ReactElement {
  return (
    <ul>
      {props.items.map((item) => {
        return (
          <li key={item.detail}>
            <StateRow
              isHighlighted={Object.hasOwn(
                props.highlightedStates,
                item.detail,
              )}
              isSelected={props.selectedDetailUrl === item.detail}
              onSelect={(): void => {
                props.onSelect(item.detail);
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
