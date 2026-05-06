import { match } from "ts-pattern";
import { type EffectReducer, type EffectReducerExec } from "use-effect-reducer";
import type { WizardEvent } from "./events";
import type {
  IngredientSelection,
  WizardState,
  CuisineSelection,
  FetchingPool,
  FetchingDetail,
} from "./state";
import type { WizardEffect } from "./effects";
import { selectRecipe } from "../utils/select-recipe";
import type { MealId } from "../models/domain";

type Exec = EffectReducerExec<WizardState, WizardEvent, WizardEffect>;

const cuisineSelection = (state: CuisineSelection, event: WizardEvent): WizardState =>
  match<WizardEvent, WizardState>(event)
    .with({ type: "NEXT" }, () => {
      if (state.area === undefined) return state;
      return {
        kind: "IngredientSelection",
        area: state.area,
      };
    })
    .with({ type: "PICK_AREA" }, (e) => ({
      kind: "CuisineSelection",
      area: e.area,
    }))
    .otherwise(() => state);

const ingredientSelection = (state: IngredientSelection, event: WizardEvent) =>
  match<WizardEvent, WizardState>(event)
    .with({ type: "PICK_INGREDIENT" }, (e) => ({
      kind: "IngredientSelection",
      area: state.area,
      ingredient: e.ingredient,
    }))
    .with({ type: "RECOMMEND" }, () => {
      if (state.ingredient === undefined) return state;
      return {
        kind: "FetchingPool",
        area: state.area,
        ingredient: state.ingredient,
      };
    })
    .otherwise(() => state);

export const fetchingPool = (state: FetchingPool, event: WizardEvent) => {
  return match<WizardEvent, WizardState>(event)
    .with({ type: "POOL_OK" }, (e) => {
      const recipe = selectRecipe(e.pool, new Set());
      if (recipe.isErr()) {
        return {
          kind: "Failure",
          area: state.area,
          ingredient: state.ingredient,
          cause: recipe.error,
        };
      }
      return {
        kind: "FetchingDetail",
        area: state.area,
        ingredient: state.ingredient,
        chosenMealId: recipe.value.id,
        pool: e.pool,
        shownIds: new Set<MealId>([recipe.value.id]),
      };
    })
    .with({ type: "POOL_ERR" }, (e) => {
      return {
        kind: "Failure",
        area: state.area,
        ingredient: state.ingredient,
        cause: e.cause,
      };
    })
    .otherwise(() => state);
};

export const fetchingDetail = (
  state: FetchingDetail,
  event: WizardEvent,
): WizardState => {
  return match<WizardEvent, WizardState>(event)
    .with({ type: "DETAIL_OK" }, (e) => ({
      kind: "RecipeRecommendation",
      area: state.area,
      ingredient: state.ingredient,
      pool: state.pool,
      shown: e.detail,
      shownIds: state.shownIds.add(e.detail.id),
    }))
    .with({ type: "DETAIL_ERR" }, (e) => ({
      kind: "Failure",
      area: state.area,
      ingredient: state.ingredient,
      cause: e.cause,
    }))
    .otherwise(() => state);
};

const transition = (state: WizardState, event: WizardEvent): WizardState => {
  return match(state)
    .with({ kind: "CuisineSelection" }, (s) => cuisineSelection(s, event))
    .with({ kind: "IngredientSelection" }, (s) => ingredientSelection(s, event))
    .with({ kind: "FetchingPool" }, (s) => fetchingPool(s, event))
    .with({ kind: "FetchingDetail" }, (s) => fetchingDetail(s, event))
    .otherwise(() => state);
};

const runEntryEffects = (state: WizardState, exec: Exec): void => {
  match(state)
    .with({ kind: "FetchingPool" }, (s) => {
      exec({ type: "fetchPool", area: s.area, ingredient: s.ingredient });
    })
    .with({ kind: "FetchingDetail" }, (s) => {
      exec({ type: "fetchDetail", id: s.chosenMealId });
    });
};

export const reducer: EffectReducer<WizardState, WizardEvent, WizardEffect> = (
  state,
  event,
  exec,
): WizardState => {
  const nextState = transition(state, event);
  if (nextState.kind !== state.kind) runEntryEffects(nextState, exec);
  return nextState;
};
