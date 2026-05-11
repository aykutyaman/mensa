import type { RecipeRecommendation as RecipeRecommendationState } from "../state";
import { RecipeCard } from "../../ui/RecipeCard";
import { useWizard } from "../context";
import StepFooter from "./StepFooter";
import { Button } from "../../ui/Button";

type Props = {
  state: RecipeRecommendationState;
};

export const RecipeRecommendation = ({ state }: Props) => {
  const [_, dispatch] = useWizard();

  return (
    <div>
      <RecipeCard
        meal={state.shown}
        onLike={() => {
          dispatch({ type: "LIKE" });
        }}
        onDislike={() => {
          dispatch({ type: "DISLIKE" });
        }}
      />
      <StepFooter>
        <div className="flex justify-between">
          <Button
            variant="ghost"
            icon="refresh"
            onClick={() => {
              dispatch({ type: "START_OVER" });
            }}
          >
            Back
          </Button>
          <Button
            variant="primary"
            iconRight="sparkle"
            disabled={state.ingredient === undefined}
            onClick={() => {
              dispatch({ type: "NEW_IDEA" });
            }}
          >
            New idea
          </Button>
        </div>
      </StepFooter>
    </div>
  );
};

export default RecipeRecommendation;
