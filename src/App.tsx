import reactLogo from "./assets/react.svg";

import viteLogo from "./assets/vite.svg";

import "./App.css";
import { useEffectReducer } from "use-effect-reducer";
import { reducer } from "./wizard/reducer";
import { filterByMainIngredient, lookupById } from "./api";
import { match } from "ts-pattern";

function App() {
  const [state, dispatch] = useEffectReducer(
    reducer,
    { kind: "CuisineSelection" },
    {
      fetchPool: (_state, effect, dispatch) => {
        let cancelled = false;
        filterByMainIngredient(effect.ingredient).then((request) => {
          request.match({
            ok: (meals) => {
              const pool = meals.filter((m) => m.area === effect.area);
              if (!cancelled && pool.length > 0) dispatch({ type: "POOL_OK", pool });
            },
            err: (error) => {
              if (!cancelled) dispatch({ type: "POOL_ERR", cause: error });
            },
          });
        });

        return () => {
          cancelled = true;
        };
      },
      fetchDetail: (_state, effect, dispatch) => {
        let cancelled = false;
        lookupById(effect.id).then((request) => {
          request.match({
            ok: (mealDetail) => {
              if (!cancelled) dispatch({ type: "DETAIL_OK", detail: mealDetail! });
            },
            err: (error) => {
              if (!cancelled) dispatch({ type: "DETAIL_ERR", cause: error });
            },
          });
        });

        return () => {
          cancelled = true;
        };
      },
      persistLike: (_state, _effect, _dispatch) => {},
      persistDislike: (_state, _effect, _dispatch) => {},
    },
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
            .with({ kind: "RecipeRecommendation" }, () => <div>Recommendation</div>)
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

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  );
}

export default App;
