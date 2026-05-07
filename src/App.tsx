import "./App.css";
import { useEffectReducer } from "use-effect-reducer";
import { wizardReducer } from "./wizard/reducer";
import { getInitialHistoryState, historyReducer } from "./history/reducer";
import { match } from "ts-pattern";
import { historyEffectMap } from "./history/effect-map";
import { wizardEffectMap } from "./wizard/effect-map";

// "52796"
function App() {
  useEffectReducer(historyReducer, getInitialHistoryState, historyEffectMap);

  const [state, dispatch] = useEffectReducer(
    wizardReducer,
    { kind: "CuisineSelection" },
    wizardEffectMap,
  );
  console.log({ state });

  return (
    <>
      <section id="center">
        <div className="hero">
          {match(state)
            .with({ kind: "CuisineSelection" }, () => <div>Cusine Selection</div>)
            .with({ kind: "IngredientSelection" }, () => <div>Ingredient Selection</div>)
            .with({ kind: "FetchingPool" }, () => <div>loading...</div>)
            .with({ kind: "FetchingDetail" }, () => <div>loading...</div>)
            .with({ kind: "RecipeRecommendation" }, () => <div>RecipeRecommendation</div>)
            .with({ kind: "Failure" }, () => <div>Failure</div>)
            .otherwise(() => null)}
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => {
            dispatch({
              type: "PICK_AREA",
              area: "Italian",
            });
          }}
        >
          PICK AREA
        </button>
        <button
          type="button"
          className="counter"
          onClick={() => {
            dispatch({
              type: "PICK_INGREDIENT",
              ingredient: "Chicken",
            });
          }}
        >
          PICK IGREDIENT
        </button>

        <button
          type="button"
          className="counter"
          onClick={() => {
            dispatch({
              type: "NEXT",
            });
          }}
        >
          NEXT
        </button>

        <button
          type="button"
          className="counter"
          onClick={() => {
            dispatch({
              type: "RECOMMEND",
            });
          }}
        >
          RECOMMEND
        </button>
      </section>

      <div className="ticks"></div>
    </>
  );
}

export default App;
