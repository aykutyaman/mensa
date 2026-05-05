import { Result } from "better-result";
import type { Meal, MealId } from "../models/domain";
import { AllRecipiesShown, NoMatchingRecipes } from "../models/errors";

export const selectRecipe = (
  pool: Meal[],
  shownIds: Set<MealId>,
): Result<Meal, NoMatchingRecipes | AllRecipiesShown> => {
  if (pool.length === 0) return Result.err(new NoMatchingRecipes({}));

  const filtered = pool.filter((meal) => !shownIds.has(meal.id));

  if (filtered.length === 0) return Result.err(new AllRecipiesShown({}));
  const max = Math.floor(Math.random() * filtered.length);
  return Result.ok(filtered[max]);
};
