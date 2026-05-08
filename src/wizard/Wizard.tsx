import { match } from "ts-pattern";
import CuisineSelection from "./components/CuisineSelection";
import Loading from "./components/Loading";
import IngredientSelection from "./components/IngredientSelection";
import RecipeRecommendation from "./components/RecipeRecommendation";
import Failure from "./components/Failure";
import { useWizard } from "./context";

export const WizardComponent = () => {
  const [state] = useWizard();
  return (
    <div>
      {match(state)
        .with({ kind: "CuisineSelection" }, (s) => <CuisineSelection state={s} />)
        .with({ kind: "IngredientSelection" }, (s) => <IngredientSelection state={s} />)
        .with({ kind: "FetchingPool" }, (_s) => <Loading />)
        .with({ kind: "FetchingDetail" }, (_s) => <Loading />)
        .with({ kind: "RecipeRecommendation" }, (s) => <RecipeRecommendation state={s} />)
        .with({ kind: "Failure" }, (s) => <Failure state={s} />)
        .exhaustive()}
    </div>
  );
};

export default WizardComponent;
