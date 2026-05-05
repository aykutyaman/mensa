// src/wizard/effects.ts
import type { Area, IngredientName, MealId } from "../models/domain";

export type WizardEffect =
  | { type: "fetchPool"; area: Area; ingredient: IngredientName }
  | { type: "fetchDetail"; id: MealId }
  | { type: "persistLike" }
  | { type: "persistDislike" };
