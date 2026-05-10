import { match } from "ts-pattern";

type Closed = { kind: "Closed"; inputValue: string };
type OpenNoHighlight = { kind: "OpenNoHighlight"; inputValue: string };
type OpenHighlighted = {
  kind: "OpenHighlighted";
  inputValue: string;
  highlightedIndex: number;
};

type State = Closed | OpenNoHighlight | OpenHighlighted;

type Event =
  | { type: "INPUT_CHANGED"; value: string } // user keystroke
  | { type: "INPUT_SYNCED_FROM_PROP"; label: string } // prop-sync effect
  | { type: "INPUT_CLICKED" }
  | { type: "KEY_ARROW_DOWN"; listLength: number }
  | { type: "KEY_ARROW_UP"; listLength: number }
  | { type: "KEY_ESCAPE" }
  | { type: "KEY_TAB" }
  | { type: "COMMIT"; label: string }
  | { type: "OPTION_HOVERED"; index: number }
  | { type: "OUTSIDE_CLICK" };

export const closed = (state: Closed, event: Event) =>
  match<Event, State>(event)
    .with({ type: "INPUT_CHANGED" }, (e) => ({
      kind: "OpenNoHighlight",
      inputValue: e.value,
    }))
    .with({ type: "INPUT_SYNCED_FROM_PROP" }, (e) => ({
      kind: "Closed",
      inputValue: e.label,
    }))
    .with({ type: "INPUT_CLICKED" }, () => ({
      kind: "OpenNoHighlight",
      inputValue: state.inputValue,
    }))
    .with({ type: "KEY_ARROW_DOWN" }, (e) =>
      e.listLength === 0
        ? state
        : {
            kind: "OpenHighlighted",
            highlightedIndex: 0,
            inputValue: state.inputValue,
          },
    )
    .with({ type: "KEY_ARROW_UP" }, (e) =>
      e.listLength === 0
        ? state
        : {
            kind: "OpenHighlighted",
            highlightedIndex: e.listLength - 1,
            inputValue: state.inputValue,
          },
    )
    .otherwise(() => state);

const openNoHighlight = (state: OpenNoHighlight, event: Event) =>
  match<Event, State>(event)
    .with({ type: "INPUT_CLICKED" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "INPUT_SYNCED_FROM_PROP" }, (e) => ({
      kind: "OpenNoHighlight",
      inputValue: e.label,
    }))
    .with({ type: "INPUT_CHANGED" }, (e) => ({
      kind: "OpenNoHighlight",
      inputValue: e.value,
    }))
    .with({ type: "OUTSIDE_CLICK" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "COMMIT" }, (e) => ({
      kind: "Closed",
      inputValue: e.label,
    }))
    .with({ type: "KEY_ARROW_DOWN" }, (e) =>
      e.listLength === 0
        ? state
        : {
            kind: "OpenHighlighted",
            highlightedIndex: 0,
            inputValue: state.inputValue,
          },
    )
    .with({ type: "KEY_ARROW_UP" }, (e) =>
      e.listLength === 0
        ? state
        : {
            kind: "OpenHighlighted",
            highlightedIndex: e.listLength - 1,
            inputValue: state.inputValue,
          },
    )
    .with({ type: "KEY_TAB" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "KEY_ESCAPE" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "OPTION_HOVERED" }, (e) => ({
      kind: "OpenHighlighted",
      inputValue: state.inputValue,
      highlightedIndex: e.index,
    }))
    .otherwise(() => state);

const openHighlighted = (state: OpenHighlighted, event: Event) =>
  match<Event, State>(event)
    .with({ type: "INPUT_CLICKED" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "INPUT_SYNCED_FROM_PROP" }, (e) => ({
      kind: "OpenHighlighted",
      inputValue: e.label,
      highlightedIndex: state.highlightedIndex,
    }))
    .with({ type: "INPUT_CHANGED" }, (e) => ({
      kind: "OpenNoHighlight",
      inputValue: e.value,
    }))
    .with({ type: "OUTSIDE_CLICK" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "COMMIT" }, (e) => ({
      kind: "Closed",
      inputValue: e.label,
    }))
    .with({ type: "KEY_ARROW_DOWN" }, (e) =>
      e.listLength === 0
        ? state
        : {
            kind: "OpenHighlighted",
            highlightedIndex: (state.highlightedIndex + 1) % e.listLength,
            inputValue: state.inputValue,
          },
    )
    .with({ type: "KEY_ARROW_UP" }, (e) =>
      e.listLength === 0
        ? state
        : {
            kind: "OpenHighlighted",
            highlightedIndex: (state.highlightedIndex - 1 + e.listLength) % e.listLength,
            inputValue: state.inputValue,
          },
    )
    .with({ type: "KEY_TAB" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "KEY_ESCAPE" }, () => ({
      kind: "Closed",
      inputValue: state.inputValue,
    }))
    .with({ type: "OPTION_HOVERED" }, (e) => ({
      kind: "OpenHighlighted",
      inputValue: state.inputValue,
      highlightedIndex: e.index,
    }))
    .otherwise(() => state);

export const comboboxReducer = (state: State, event: Event): State =>
  match(state)
    .with({ kind: "Closed" }, (s) => closed(s, event))
    .with({ kind: "OpenNoHighlight" }, (s) => openNoHighlight(s, event))
    .with({ kind: "OpenHighlighted" }, (s) => openHighlighted(s, event))
    .exhaustive();

export const getComboboxInitialState = (): State => ({
  kind: "Closed",
  inputValue: "",
});
