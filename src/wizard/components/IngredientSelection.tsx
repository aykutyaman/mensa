import { match } from "ts-pattern";
import { useCatalog } from "../../catalog";
import { ProgressBar } from "../../ui/ProgressBar";
import Combobox from "../../ui/Combobox/index";
import { useWizard } from "../context";
import { Button } from "../../ui/Button";
import StepFooter from "./StepFooter";
import type { Ingredient } from "../../models/domain";
import type { IngredientSelection as IngredientSelectionState } from "../state";

type Props = {
  state: IngredientSelectionState;
};

export const IngredientSelection = ({ state }: Props) => {
  const [catalog] = useCatalog();
  const [_, wizardDispatch] = useWizard();

  return (
    <div>
      <ProgressBar step={2} total={2} label="Ingredient" />
      <h2 className="text-2xl font-medium my-4" id="ingredient-heading">
        What is the <span className="text-coral">main ingredient?</span>
      </h2>
      <p>Type to search.</p>
      {match(catalog)
        .with({ kind: "Ready" }, ({ ingredients }) => (
          <Combobox<Ingredient>
            items={ingredients}
            itemToString={(item) => (item ? item.name : "")}
            selectedItem={ingredients.find((i) => i.name === state.ingredient) ?? null}
            aria-labelledby="ingredient-heading"
            onSelectedItemChange={(changes) => {
              if (changes.selectedItem) {
                wizardDispatch({
                  type: "PICK_INGREDIENT",
                  ingredient: changes.selectedItem.name,
                });
              } else {
                wizardDispatch({ type: "UNPICK_INGREDIENT" });
              }
              //
            }}
          />
        ))
        .otherwise(() => null)}
      <StepFooter>
        <div className="flex justify-between">
          <Button
            variant="ghost"
            icon="arrow-left"
            onClick={() => {
              wizardDispatch({ type: "BACK" });
            }}
          >
            Back
          </Button>
          <Button
            variant="primary"
            iconRight="sparkle"
            disabled={state.ingredient === undefined}
            onClick={() => {
              wizardDispatch({ type: "RECOMMEND" });
            }}
          >
            Recommend
          </Button>
        </div>
      </StepFooter>
    </div>
  );
};

export default IngredientSelection;
