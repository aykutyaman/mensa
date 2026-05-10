import { match } from "ts-pattern";
import { useCatalog } from "../../catalog";
import { ProgressBar } from "../../ui/ProgressBar";
import Combobox from "../../ui/Combobox/index";
import { useWizard } from "../context";
import { Button } from "../../ui/Button";
import StepFooter from "./StepFooter";
import type { Cuisine } from "../../models/domain";
import type { CuisineSelection as CuisineSelectionState } from "../state";

type Props = {
  state: CuisineSelectionState;
};

export const CuisineSelection = ({ state }: Props) => {
  const [catalog] = useCatalog();
  const [_, wizardDispatch] = useWizard();

  return (
    <div>
      <ProgressBar step={1} total={2} label="Cuisine" />
      <h2 className="text-2xl font-medium my-4" id="cuisine-heading">
        <span className="text-coral">Pick</span> a cuisine
      </h2>
      <p>Type to filter, or scroll the list.</p>
      {match(catalog)
        .with({ kind: "Ready" }, ({ areas }) => (
          <Combobox<Cuisine>
            items={areas}
            itemToString={(item) => (item ? item.area : "")}
            selectedItem={areas.find((area) => area.area === state.area) ?? null}
            aria-labelledby="cuisine-heading"
            onSelectedItemChange={(changes) => {
              if (changes.selectedItem) {
                wizardDispatch({ type: "PICK_AREA", area: changes.selectedItem.area });
              } else {
                wizardDispatch({ type: "UNPICK_AREA" });
              }
            }}
          />
        ))
        .otherwise(() => null)}
      <StepFooter>
        <div className="flex justify-end">
          <Button
            variant="primary"
            iconRight="arrow-right"
            disabled={state.area === undefined}
            onClick={() => {
              wizardDispatch({ type: "NEXT" });
            }}
          >
            Continue
          </Button>
        </div>
      </StepFooter>
    </div>
  );
};

export default CuisineSelection;
