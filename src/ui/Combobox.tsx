type ComboboxProps<T> = {
  items: T[];
  itemToString: (item: T | null) => string;
  onSelectedItemChange: (changes: { selectedItem: T | null }) => void;
  selectedItem: T | null;
};

export const Combobox = <T,>(props: ComboboxProps<T>) => {
  return (
    <select
      value={props.itemToString(props.selectedItem ?? null)}
      onChange={(e) => {
        const picked =
          props.items.find((a) => props.itemToString(a) === e.target.value) ?? null;

        props.onSelectedItemChange({ selectedItem: picked });
      }}
    >
      <option value="">--Please choose an option--</option>
      {props.items.map((item) => {
        const str = props.itemToString(item);
        return <option value={str}>{str}</option>;
      })}
    </select>
  );
};

export default Combobox;
