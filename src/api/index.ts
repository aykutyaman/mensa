import { createApi } from "../utils/create-api";
import * as model from "../models/api";

export const listAllArea = createApi({
  method: "get",
  url: "/list.php?a=list",
  output: model.ListAllAreaOutput,
});

export const listAllIngredients = createApi({
  method: "get",
  url: "/list.php?i=list",
  output: model.ListAllIngredientsOutput,
});

export const filterByMainIngredient = createApi({
  method: "get",
  url: (ingredientName) => `/afilter.php?i=${encodeURIComponent(ingredientName)}`,
  input: model.FilterByMainIngredientInput,
  output: model.FilterByMainIngredientOutput,
});

export const lookupById = createApi({
  method: "get",
  url: (mealId) => `/lookup.php?i=${mealId}`,
  input: model.LookupByIdInput,
  output: model.LookupByIdOutput,
});
