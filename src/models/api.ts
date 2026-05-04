import * as model from "./domain";

export const ListAllAreaOutput = model.listOf(model.CuisineSchema);

export const ListAllIngredientsOutput = model.listOf(model.IngredientSchema);

export const FilterByMainIngredientInput = model.IngredientName;
export const FilterByMainIngredientOutput = model.nullableListOf(model.MealSchema);

export const LookupByIdInput = model.MealId;
export const LookupByIdOutput = model.singleton(model.MealDetailSchema);
