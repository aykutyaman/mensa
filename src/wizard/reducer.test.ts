import { beforeEach, describe, expect, test, vi } from "vitest";
import { wizardReducer } from "./reducer";
import type { WizardState } from "./state";
import type { WizardEffect } from "./effects";
import type { MealDetail } from "../models/domain";
import { NoMatchingRecipes } from "../models/errors";

type Exec = Parameters<typeof wizardReducer>[2];

describe("wizardReducer", () => {
  let exec: Exec;

  beforeEach(() => {
    exec = vi.fn() as unknown as Exec;
  });

  test("CuisineSelection with area + NEXT → IngredientSelection", () => {
    const state: WizardState = { kind: "CuisineSelection", area: "Italian" };
    const next = wizardReducer(state, { type: "NEXT" }, exec);
    const expected: WizardState = { kind: "IngredientSelection", area: "Italian" };
    expect(next).toEqual(expected);
    expect(exec).not.toHaveBeenCalled();
  });

  test("CuisineSelection without area + NEXT → no transition (guard)", () => {
    const state: WizardState = { kind: "CuisineSelection" };
    const next = wizardReducer(state, { type: "NEXT" }, exec);
    expect(next).toEqual(state);
    expect(exec).not.toHaveBeenCalled();
  });

  test("IngredientSelection + RECOMMEND → FetchingPool, dispatches fetchPool effect", () => {
    const state: WizardState = {
      kind: "IngredientSelection",
      area: "Italy",
      ingredient: "Egg",
    };
    const next = wizardReducer(state, { type: "RECOMMEND" }, exec);
    const expected: WizardState = {
      kind: "FetchingPool",
      area: "Italy",
      ingredient: "Egg",
    };
    const expectedEffect: WizardEffect = {
      type: "fetchPool",
      area: "Italy",
      ingredient: "Egg",
    };
    expect(next).toEqual(expected);
    expect(exec).toHaveBeenCalledTimes(1);
    expect(exec).toHaveBeenCalledWith(expectedEffect);
  });

  test("FetchingPool + POOL_OK with matching pool → FetchingDetail, dispatches fetchDetail", () => {
    const pool = [
      { area: "Italian", country: "Italia", id: "1", image: "i", title: "t1" },
      {
        area: "British",
        country: "United Kingdom",
        id: "3",
        image: "i",
        title: "br",
      },
    ];
    const state: WizardState = {
      kind: "FetchingPool",
      area: "Italian",
      ingredient: "Egg",
    };
    const next = wizardReducer(
      state,
      {
        type: "POOL_OK",
        pool: pool,
      },
      exec,
    );
    const expected: WizardState = {
      kind: "FetchingDetail",
      area: "Italian",
      ingredient: "Egg",
      chosenMealId: "1",
      pool: pool.slice(0, 1),
      shownIds: new Set(["1"]),
    };
    const expectedEffect: WizardEffect = {
      type: "fetchDetail",
      id: "1",
    };
    expect(next).toEqual(expected);
    expect(exec).toHaveBeenCalledTimes(1);
    expect(exec).toHaveBeenCalledWith(expectedEffect);
  });

  test("FetchingPool + POOL_OK with no area match → Failure (NoMatchingRecipes)", () => {
    const pool = [
      { area: "British", country: "UK", id: "3", image: "i", title: "br" },
      { area: "Mexican", country: "Mexico", id: "4", image: "i", title: "mx" },
    ];
    const state: WizardState = {
      kind: "FetchingPool",
      area: "Italian",
      ingredient: "Egg",
    };
    const next = wizardReducer(state, { type: "POOL_OK", pool }, exec);
    expect(next.kind).toBe("Failure");
    if (next.kind === "Failure") {
      expect(next.area).toBe("Italian");
      expect(next.ingredient).toBe("Egg");
      expect(NoMatchingRecipes.is(next.cause)).toBe(true);
    }
    expect(exec).not.toHaveBeenCalled();
  });

  test("RecipeRecommendation + NEW_IDEA → FetchingDetail, reuses pool, shownIds grows", () => {
    const pool = [
      { area: "Italian", country: "Italia", id: "1", image: "i", title: "t1" },
      { area: "Italian", country: "Italia", id: "2", image: "i", title: "t2" },
    ];
    const shown = {
      id: "1",
      title: "t1",
      image: "i",
      category: "Cat",
      area: "Italian",
      instructions: "...",
      youtubeUrl: null,
      sourceUrl: null,
      tags: [],
      ingredients: [],
    } as MealDetail;
    const state: WizardState = {
      kind: "RecipeRecommendation",
      area: "Italian",
      ingredient: "Egg",
      pool,
      shownIds: new Set(["1"]),
      shown,
    };
    const next = wizardReducer(state, { type: "NEW_IDEA" }, exec);
    const expected: WizardState = {
      kind: "FetchingDetail",
      area: "Italian",
      ingredient: "Egg",
      pool,
      chosenMealId: "2",
      shownIds: new Set(["1", "2"]),
    };
    const expectedEffect: WizardEffect = {
      type: "fetchDetail",
      id: "2",
    };
    expect(next).toEqual(expected);
    expect(exec).toHaveBeenCalledTimes(1);
    expect(exec).toHaveBeenCalledWith(expectedEffect);
  });

  test("RecipeRecommendation + LIKE → liked=true, dispatches persistEntry", () => {
    const pool = [
      { area: "Italian", country: "Italia", id: "1", image: "i", title: "Pasta" },
    ];
    const shown = {
      id: "1",
      title: "Pasta",
      image: "img-url",
      category: "Cat",
      area: "Italian",
      instructions: "...",
      youtubeUrl: null,
      sourceUrl: null,
      tags: [],
      ingredients: [],
    } as MealDetail;
    const state: WizardState = {
      kind: "RecipeRecommendation",
      area: "Italian",
      ingredient: "Egg",
      pool,
      shownIds: new Set(["1"]),
      shown,
    };
    const next = wizardReducer(state, { type: "LIKE" }, exec);
    const expected: WizardState = {
      ...state,
      shown: { ...shown, liked: true },
    };
    const expectedEffect: WizardEffect = {
      type: "persistEntry",
      entry: {
        liked: true,
        image: "img-url",
        inputs: { area: "Italian", ingredient: "Egg" },
        mealId: "1",
        title: "Pasta",
      },
    };
    expect(next).toEqual(expected);
    expect(exec).toHaveBeenCalledTimes(1);
    expect(exec).toHaveBeenCalledWith(expectedEffect);
  });

  test("Failure + START_OVER → CuisineSelection without area", () => {
    const state: WizardState = {
      kind: "Failure",
      area: "Italian",
      ingredient: "Egg",
      cause: new NoMatchingRecipes({}),
    };
    const next = wizardReducer(state, { type: "START_OVER" }, exec);
    const expected: WizardState = { kind: "CuisineSelection" };
    expect(next).toEqual(expected);
    expect(exec).not.toHaveBeenCalled();
  });
});
