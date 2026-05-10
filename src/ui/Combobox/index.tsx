import { useEffect, useId, useReducer, useRef } from "react";
import { comboboxReducer, getComboboxInitialState } from "./reducer";
import { Icon } from "../Icon";

type ComboboxProps<T> = {
  items: T[];
  itemToString: (item: T | null) => string;
  onSelectedItemChange: (changes: { selectedItem: T | null }) => void;
  selectedItem: T | null;
  maxVisibleItems?: number;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export const Combobox = <T,>({
  items,
  itemToString,
  onSelectedItemChange,
  selectedItem,
  maxVisibleItems,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ComboboxProps<T>) => {
  const [state, dispatch] = useReducer(comboboxReducer, getComboboxInitialState());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  const id = useId();

  const listboxId = `${id}-listbox`;
  const optionId = (i: number) => `${id}-option-${i}`;

  const ITEM_HEIGHT_PX = 36;
  const maxHeightPx = (maxVisibleItems ?? 8) * ITEM_HEIGHT_PX;

  const filteredItems = items.filter((item) =>
    itemToString(item).toLowerCase().includes(state.inputValue.toLowerCase()),
  );

  const highlightedIndex =
    state.kind === "OpenHighlighted" ? state.highlightedIndex : null;

  useEffect(() => {
    if (highlightedIndex) {
      itemRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedIndex]);

  useEffect(() => {
    if (state.kind === "Closed") return;
    const handleMousedown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        dispatch({ type: "OUTSIDE_CLICK" });
      }
    };

    document.addEventListener("mousedown", handleMousedown);

    return () => {
      document.removeEventListener("mousedown", handleMousedown);
    };
  }, [state.kind]);

  useEffect(() => {
    dispatch({ type: "INPUT_SYNCED_FROM_PROP", label: itemToString(selectedItem) });
  }, [selectedItem, dispatch, itemToString]);

  const commit = (item: T) => {
    onSelectedItemChange({ selectedItem: item }); // 1. side effect
    dispatch({ type: "COMMIT", label: itemToString(item) }); // 2. pure state transition
  };

  return (
    <div ref={rootRef}>
      <div className="relative">
        <Icon
          name="search"
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-4 pointer-events-none"
        />
        <input
          type="text"
          role="combobox"
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-expanded={state.kind !== "Closed"}
          aria-activedescendant={
            state.kind === "OpenHighlighted"
              ? optionId(state.highlightedIndex)
              : undefined
          }
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          autoComplete="off"
          autoCorrect="off" // Safari/iOS text munging
          spellCheck={false} // red squiggles under cuisine names
          placeholder="Pick a cuisine"
          value={state.inputValue}
          onClick={() => {
            dispatch({ type: "INPUT_CLICKED" });
          }}
          onKeyDown={(e) => {
            // TODO: refactor with match
            if (e.key === "ArrowDown") {
              e.preventDefault();
              dispatch({ type: "KEY_ARROW_DOWN", listLength: filteredItems.length });
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              dispatch({ type: "KEY_ARROW_UP", listLength: filteredItems.length });
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (state.kind === "OpenHighlighted") {
                commit(filteredItems[state.highlightedIndex]);
              } else if (state.kind === "OpenNoHighlight") {
                dispatch({ type: "INPUT_CLICKED" });
              }
            } else if (e.key === "Tab") {
              dispatch({ type: "KEY_TAB" });
            } else if (e.key === "Escape") {
              dispatch({ type: "KEY_ESCAPE" });
            }
          }}
          className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-border rounded-lg text-ink-2 placeholder:text-ink-4 focus-visible:outline-none focus-visible:shadow-focus transition"
          onChange={(e) => {
            dispatch({ type: "INPUT_CHANGED", value: e.target.value });
          }}
        />
      </div>
      {state.kind !== "Closed" && filteredItems.length > 0 && (
        <ul
          role="listbox"
          className="mt-1.5 bg-white border border-border rounded-lg shadow-sm py-1 overflow-y-auto"
          style={{ maxHeight: maxHeightPx }}
          id={listboxId}
        >
          {filteredItems.map((item, i) => {
            const itemS = itemToString(item);
            const isHighlighted =
              state.kind === "OpenHighlighted" && state.highlightedIndex === i;
            const isSelected = item === selectedItem;

            const classes = [
              "px-3 py-2 text-sm cursor-pointer",
              isHighlighted ? "bg-coral-soft text-ink-2" : "text-ink-2",
              isSelected && "font-semibold",
            ]
              .filter(Boolean)
              .join(" ");
            const itemId = optionId(i);

            return (
              <li
                id={itemId}
                key={itemId}
                role="option"
                aria-selected={isSelected}
                className={classes}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                onMouseOver={() => {
                  dispatch({ type: "OPTION_HOVERED", index: i });
                }}
                onClick={() => {
                  commit(item);
                }}
              >
                {itemS}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Combobox;
