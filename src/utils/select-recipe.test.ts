import { describe, expect, test } from "vitest";
import { Result } from "better-result";
import { selectRecipe } from "./select-recipe";
import { NoMatchingRecipes, AllRecipiesShown } from "../models/errors";

describe("selectRecipe", () => {
  test("empty array", () => {
    const recipe = selectRecipe([], new Set());

    expect(Result.isError(recipe)).toBe(true);
    if (Result.isError(recipe)) {
      expect(NoMatchingRecipes.is(recipe.error)).toBe(true);
    }
  });
  test("pool has only one item, with empty shownIds", () => {
    const recipe = selectRecipe(
      [{ area: "Italian", country: "Italy", id: "1", image: "url", title: "title" }],
      new Set(),
    );

    expect(Result.isOk(recipe)).toBe(true);
    if (Result.isOk(recipe)) {
      expect(recipe.value.id).toBe("1");
    }
  });
  test("pool has only one item, with shownIds having it ", () => {
    const recipe = selectRecipe(
      [{ area: "Italian", country: "Italy", id: "1", image: "url", title: "title" }],
      new Set(["1"]),
    );

    expect(Result.isError(recipe)).toBe(true);
    if (Result.isError(recipe)) {
      expect(AllRecipiesShown.is(recipe.error)).toBe(true);
    }
  });
});
