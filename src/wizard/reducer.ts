import { match } from "ts-pattern";
import {
  type EffectReducer,
  type EffectReducerExec,
  type InitialEffectStateGetter,
} from "use-effect-reducer";
import type { WizardEvent } from "./events";
import type {
  IngredientSelection,
  WizardState,
  CuisineSelection,
  FetchingPool,
  FetchingDetail,
  RecipeRecommendation,
  Failure,
} from "./state";
import type { WizardEffect } from "./effects";
import { selectRecipe } from "../utils/select-recipe";
import type { HistoryEntryDraft, MealId } from "../models/domain";

type Exec = EffectReducerExec<WizardState, WizardEvent, WizardEffect>;

const makeEntryDraft = (
  state: RecipeRecommendation,
  liked: boolean,
): HistoryEntryDraft => ({
  liked,
  image: state.shown.image,
  inputs: { area: state.area, ingredient: state.ingredient },
  mealId: state.shown.id,
  title: state.shown.title,
});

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
    .with({ type: "UNPICK_AREA" }, () => ({
      kind: "CuisineSelection",
    }))
    .otherwise(() => state);

const ingredientSelection = (
  state: IngredientSelection,
  event: WizardEvent,
  exec: Exec,
): WizardState =>
  match<WizardEvent, WizardState>(event)
    .with({ type: "PICK_INGREDIENT" }, (e) => ({
      kind: "IngredientSelection",
      area: state.area,
      ingredient: e.ingredient,
    }))
    .with({ type: "UNPICK_INGREDIENT" }, () => ({
      kind: "IngredientSelection",
      area: state.area,
    }))
    .with({ type: "BACK" }, () => ({
      kind: "CuisineSelection",
      area: state.area,
    }))
    .with({ type: "RECOMMEND" }, () => {
      if (state.ingredient === undefined) return state;
      exec({ type: "fetchPool", area: state.area, ingredient: state.ingredient });
      return {
        kind: "FetchingPool",
        area: state.area,
        ingredient: state.ingredient,
      };
    })
    .otherwise(() => state);

export const fetchingPool = (state: FetchingPool, event: WizardEvent, exec: Exec) => {
  return match<WizardEvent, WizardState>(event)
    .with({ type: "POOL_OK" }, (e) => {
      const pool = e.pool.filter((item) => item.area === state.area);
      const recipe = selectRecipe(pool, new Set());
      if (recipe.isErr()) {
        return {
          kind: "Failure",
          area: state.area,
          ingredient: state.ingredient,
          cause: recipe.error,
        };
      }
      exec({ type: "fetchDetail", id: recipe.value.id });
      return {
        kind: "FetchingDetail",
        area: state.area,
        ingredient: state.ingredient,
        chosenMealId: recipe.value.id,
        pool: pool,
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
      shownIds: new Set([...state.shownIds, e.detail.id]),
    }))
    .with({ type: "DETAIL_ERR" }, (e) => ({
      kind: "Failure",
      area: state.area,
      ingredient: state.ingredient,
      cause: e.cause,
    }))
    .otherwise(() => state);
};

const recipeRecommendation = (
  state: RecipeRecommendation,
  event: WizardEvent,
  exec: Exec,
) =>
  match<WizardEvent, WizardState>(event)
    .with({ type: "LIKE" }, () => {
      exec({
        type: "persistEntry",
        entry: makeEntryDraft(state, true),
      });
      return {
        ...state,
        shown: {
          ...state.shown,
          liked: true,
        },
      };
    })
    .with({ type: "DISLIKE" }, () => {
      exec({
        type: "persistEntry",
        entry: makeEntryDraft(state, false),
      });
      return {
        ...state,
        shown: {
          ...state.shown,
          liked: false,
        },
      };
    })
    .with({ type: "NEW_IDEA" }, () => {
      const recipe = selectRecipe(state.pool, state.shownIds);
      if (recipe.isErr()) {
        return {
          kind: "Failure",
          area: state.area,
          ingredient: state.ingredient,
          cause: recipe.error,
        };
      }
      exec({ type: "fetchDetail", id: recipe.value.id });
      return {
        kind: "FetchingDetail",
        area: state.area,
        ingredient: state.ingredient,
        chosenMealId: recipe.value.id,
        pool: state.pool,
        shownIds: new Set<MealId>([...state.shownIds, recipe.value.id]),
      };
    })
    .with({ type: "START_OVER" }, () => ({
      kind: "CuisineSelection",
    }))
    .otherwise(() => state);

export const failure = (state: Failure, event: WizardEvent): WizardState =>
  match<WizardEvent, WizardState>(event)
    .with({ type: "START_OVER" }, () => ({ kind: "CuisineSelection" }))
    .with({ type: "RETRY" }, () => ({
      kind: "IngredientSelection",
      area: state.area,
      ingredient: state.ingredient,
    }))
    .otherwise(() => state);

export const wizardReducer: EffectReducer<WizardState, WizardEvent, WizardEffect> = (
  state,
  event,
  exec,
): WizardState => {
  return match(state)
    .with({ kind: "CuisineSelection" }, (s) => cuisineSelection(s, event))
    .with({ kind: "IngredientSelection" }, (s) => ingredientSelection(s, event, exec))
    .with({ kind: "FetchingPool" }, (s) => fetchingPool(s, event, exec))
    .with({ kind: "FetchingDetail" }, (s) => fetchingDetail(s, event))
    .with({ kind: "RecipeRecommendation" }, (s) => recipeRecommendation(s, event, exec))
    .with({ kind: "Failure" }, (s) => failure(s, event))
    .exhaustive();
};

export const getInitialWizardState: InitialEffectStateGetter<
  WizardState,
  WizardEvent,
  WizardEffect
> = () => {
  return { kind: "CuisineSelection" };
};
