import { Area, IngredientName, type Meal, type MealDetail } from "../models/domain";

export type WizardEvent =
  // ---- user-initiated ---
  | { type: "PICK_AREA"; area: Area }
  | { type: "PICK_INGREDIENT"; ingredient: IngredientName }
  | { type: "NEXT" }
  | { type: "BACK" }
  | { type: "UNPICK_AREA" } // ??
  | { type: "UNPICK_INGREDIENT" } // ??
  | { type: "RECOMMEND" } // dispatches the fetchPool effect
  | { type: "NEW_IDEA" } // another recipe with the same criteria
  | { type: "START_OVER" }
  | { type: "RETRY" } // to the IngredientSelection
  | { type: "LIKE" }
  | { type: "DISLIKE" }
  // ---- effect-completion
  | { type: "POOL_OK"; pool: Meal[] }
  | { type: "POOL_ERR" } // TODO: handle with AppError type
  | { type: "DETAIL_OK"; detail: MealDetail }
  | { type: "DETAIL_ERR" }; // TODO: handle with AppError type
