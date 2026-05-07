// src/wizard/effects.ts
import type { Area, HistoryEntryDraft, IngredientName, MealId } from "../models/domain";

export type WizardEffect =
  | { type: "fetchPool"; area: Area; ingredient: IngredientName }
  | { type: "fetchDetail"; id: MealId }
  | { type: "persistEntry"; entry: HistoryEntryDraft };
