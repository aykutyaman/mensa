import { useEffect, useReducer, useRef } from "react";
import { comboboxReducer, getComboboxInitialState } from "./reducer";
import { Icon } from "../Icon";

type ComboboxProps<T> = {
  items: T[];
  itemToString: (item: T | null) => string;
  onSelectedItemChange: (changes: { selectedItem: T | null }) => void;
  selectedItem: T | null;
};

export const Combobox = <T,>({
  items,
  itemToString,
  onSelectedItemChange,
  selectedItem,
}: ComboboxProps<T>) => {
  const [state, dispatch] = useReducer(comboboxReducer, getComboboxInitialState());

  const rootRef = useRef<HTMLDivElement | null>(null);

  const filteredItems = items.filter((item) =>
    itemToString(item).toLowerCase().includes(state.inputValue.toLowerCase()),
  );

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
    if (selectedItem) {
      dispatch({ type: "INPUT_SYNCED_FROM_PROP", label: itemToString(selectedItem) });
    }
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
          placeholder="Pick a cuisine"
          value={state.inputValue}
          onClick={() => {
            dispatch({ type: "INPUT_CLICKED" });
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
          className="mt-1.5 bg-white border border-border rounded-lg shadow-sm py-1"
        >
          {filteredItems.map((item) => {
            const itemS = itemToString(item);
            return (
              <li
                role="option"
                aria-selected="false"
                className="px-3 py-2 text-sm text-ink-2 cursor-pointer hover:bg-coral-soft"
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
