import {
  Area,
  IngredientName,
  MealId,
  type Meal,
  type MealDetail,
} from "../models/domain";
import type { AppError } from "../models/errors";

export type CuisineSelection = {
  kind: "CuisineSelection";
  area?: Area;
};

export type IngredientSelection = {
  kind: "IngredientSelection";
  area: Area;
  ingredient?: IngredientName;
};

export type FetchingPool = {
  kind: "FetchingPool";
  area: Area;
  ingredient: IngredientName;
};

export type FetchingDetail = {
  kind: "FetchingDetail";
  area: Area;
  ingredient: IngredientName;
  pool: Meal[]; // filter.php could return null. Should we make the pool nullable?
  chosenMealId: MealId;
  shownIds: Set<MealId>;
};

export type RecipeRecommendation = {
  kind: "RecipeRecommendation";
  area: Area;
  ingredient: IngredientName;
  pool: Meal[]; // filter.php could return null. Should we make the pool nullable?
  shownIds: Set<MealId>;
  shown: MealDetail;
};

export type Failure = {
  kind: "Failure";
  area: Area;
  ingredient: IngredientName;
  cause: AppError;
};

export type WizardState =
  | CuisineSelection
  | IngredientSelection
  | FetchingPool
  | FetchingDetail
  | RecipeRecommendation
  | Failure;
