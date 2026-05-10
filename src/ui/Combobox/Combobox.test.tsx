import { describe, test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Combobox } from "./index";

const items = ["Italian", "Indian", "Japanese", "Mexican", "Thai"];
const itemToString = (i: string | null) => i ?? "";

type Props = React.ComponentProps<typeof Combobox<string>>;

function renderCombobox(overrides: Partial<Props> = {}) {
  const user = userEvent.setup();
  const onSelectedItemChange = vi.fn();
  const utils = render(
    <Combobox
      items={items}
      itemToString={itemToString}
      onSelectedItemChange={onSelectedItemChange}
      selectedItem={null}
      {...overrides}
    />,
  );
  return { ...utils, onSelectedItemChange, user };
}

describe("Combobox — live filtering", () => {
  test("F1: typing 'ia' filters to ['Italian', 'Indian'] in order", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "ia");

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent("Italian");
    expect(options[1]).toHaveTextContent("Indian");
  });

  test("F2: case-insensitive — typing 'IA' matches the same options as F1", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "IA");

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
  });
  test("F3: typing 'zzzz' matches nothing — no role='option' rendered", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "zzzz");

    const options = screen.queryAllByRole("option");

    expect(options.length).toBe(0);
  });
  test("F4: typing then clearing the input restores the full 5-item list", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "ia");
    await user.keyboard("{Backspace}{Backspace}"); // user.clear(input);

    const options = screen.queryAllByRole("option");
    expect(options.length).toBe(5);
  });
});

describe("Combobox · R — initial render", () => {
  test("R1: mount with selectedItem=null — input empty, listbox absent", () => {
    renderCombobox({ selectedItem: null });

    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
  test("R2: mount with selectedItem='Italian' — input value is 'Italian'", () => {
    renderCombobox({ selectedItem: "Italian" });

    expect(screen.getByRole("combobox")).toHaveValue("Italian");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("Combobox · M — mouse interactions", () => {
  test("M1: clicking an option fires onSelectedItemChange with the picked item, closes the popup, sets input value to the label", () => {});
  test("M2: clicking outside the combobox root closes the popup, no commit", () => {});
  test("M3: clicking a closed input opens the popup", () => {});
  test("M4: clicking an open input closes the popup (toggle)", () => {});
});

describe("Combobox · P — prop sync", () => {
  test("P1: re-render with selectedItem null → 'Italian' updates input value to 'Italian'", () => {});
  test("P2: re-render with selectedItem 'Italian' → 'Mexican' updates input value to 'Mexican'", () => {});
  test("P3: type without committing, then outside-click — input keeps the typed text (no blur-revert)", () => {});
});

describe("Combobox · K — keyboard", () => {
  test("K1: ↓ from closed popup opens it and highlights index 0 ('Italian')", () => {});
  test("K2: ↓ on last item ('Thai', index 4) wraps highlight to 'Italian' (index 0)", () => {});
  test("K3: ↑ from closed popup opens it and highlights last index ('Thai', index 4)", () => {});
  test("K4: ↑ on first item ('Italian', index 0) wraps highlight to 'Thai' (index 4)", () => {});
  test("K5: Enter on highlighted commits, closes popup, fires onSelectedItemChange once", () => {});
  test("K6: Enter on OpenNoHighlight closes popup; onSelectedItemChange NOT called (per spec deviation)", () => {});
  test("K7: Esc closes popup; no commit; input value unchanged; focus stays on input", () => {});
  test("K8: Esc on closed popup with non-empty input is a no-op", () => {});
  test("K9: Tab closes popup; no commit", () => {});
  test("K10: typing a printable character on a closed popup opens it", () => {});
  test("K-empty: ↓ with empty filtered list ('zzzz') is a no-op — no crash, no commit", () => {});
});

describe("Combobox · H — highlight behavior", () => {
  test("H1: opening popup with selectedItem=null shows no auto-highlight", () => {});
  test("H3: typing in OpenHighlighted resets the highlight (drops to OpenNoHighlight)", () => {});
});
