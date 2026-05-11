import { z } from "zod";
import * as model from "./domain";

export const ListAllAreaOutput = model.listOf(model.CuisineSchema);
export type ListAllAreaOutput = z.infer<typeof ListAllAreaOutput>;

export const ListAllIngredientsOutput = model.listOf(model.IngredientSchema);
export type ListAllIngredientsOutput = z.infer<typeof ListAllIngredientsOutput>;

export const FilterByMainIngredientInput = model.IngredientName;
export type FilterByMainIngredientInput = z.infer<typeof FilterByMainIngredientInput>;

export const FilterByMainIngredientOutput = model.nullableListOf(model.MealSchema);
export type FilterByMainIngredientOutput = z.infer<typeof FilterByMainIngredientOutput>;

export const LookupByIdInput = model.MealId;
export type LookupByIdInput = z.infer<typeof LookupByIdInput>;

export const LookupByIdOutput = model.singleton(model.MealDetailSchema);
export type LookupByIdOutput = z.infer<typeof LookupByIdOutput>;
