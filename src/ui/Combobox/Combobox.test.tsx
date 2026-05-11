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
  test("typing 'ia' filters to ['Italian', 'Indian'] in order", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "ia");

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent("Italian");
    expect(options[1]).toHaveTextContent("Indian");
  });

  test("case-insensitive — typing 'IA' matches the same options", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "IA");

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
  });
  test("typing 'zzzz' matches nothing — no role='option' rendered", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "zzzz");

    const options = screen.queryAllByRole("option");

    expect(options.length).toBe(0);
  });
  test("typing then clearing the input restores the full 5-item list", async () => {
    const { user } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "ia");
    await user.keyboard("{Backspace}{Backspace}"); // user.clear(input);

    const options = screen.queryAllByRole("option");
    expect(options.length).toBe(5);
  });
});

describe("Combobox — initial render", () => {
  test("mount with selectedItem=null — input empty, listbox absent", () => {
    renderCombobox({ selectedItem: null });

    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
  test("mount with selectedItem='Italian' — input value is 'Italian'", () => {
    renderCombobox({ selectedItem: "Italian" });

    expect(screen.getByRole("combobox")).toHaveValue("Italian");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("Combobox — mouse interactions", () => {
  test("clicking outside the combobox root closes the popup, no commit", async () => {
    const { user, onSelectedItemChange } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "it");

    const options1 = screen.getAllByRole("option");
    expect(options1.length).toBe(1);

    await user.click(document.body);

    const options2 = screen.queryAllByRole("option");
    expect(options2.length).toBe(0);

    expect(onSelectedItemChange).not.toHaveBeenCalled();
  });
});

describe("Combobox — prop sync", () => {
  test("re-render with selectedItem null → 'Italian' updates input value to 'Italian'", () => {
    const { rerender } = renderCombobox({ selectedItem: null });
    const input = screen.getByRole("combobox");

    expect(input).not.toHaveValue();

    rerender(
      <Combobox
        items={items}
        itemToString={itemToString}
        onSelectedItemChange={() => {}}
        selectedItem={"Italian"}
      />,
    );

    expect(input).toHaveValue("Italian");
  });
});

describe("Combobox — keyboard", () => {
  test("↓ from closed popup opens it and highlights index 0 ('Italian')", async () => {
    const { user } = renderCombobox();

    const input = screen.getByRole("combobox");

    input.focus();

    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("listbox")).toBeInTheDocument();

    const firstOption = screen.getByRole("option", { name: "Italian" });
    expect(input).toHaveAttribute("aria-activedescendant", firstOption.id);
  });
  test("Enter on highlighted commits, closes popup, fires onSelectedItemChange once", async () => {
    const { user, onSelectedItemChange } = renderCombobox();
    const input = screen.getByRole("combobox");

    input.focus();

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    expect(onSelectedItemChange).toHaveBeenCalledWith({ selectedItem: "Indian" });
  });
  test("Esc closes popup; no commit; input value unchanged; focus stays on input", async () => {
    const { user, onSelectedItemChange } = renderCombobox();
    const input = screen.getByRole("combobox");

    input.focus();
    await user.type(input, "it");

    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    expect(input.getAttribute("value")).toBe("it");
    expect(onSelectedItemChange).not.toHaveBeenCalled();
    expect(input).toHaveFocus();
  });
  test("↓ with empty filtered list ('zzzz') is a no-op — no crash, no commit", async () => {
    const { user, onSelectedItemChange } = renderCombobox();
    const input = screen.getByRole("combobox");

    await user.type(input, "zzz");
    await user.keyboard("{ArrowDown}");

    expect(input).not.toHaveAttribute("aria-activedescendant");
    expect(onSelectedItemChange).not.toHaveBeenCalled();
  });
});
